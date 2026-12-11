import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { siteTemplates } from "../tina/site-templates.ts";
import { anchorError, displayPhone, fareError, fareKeys } from "../src/lib/site-validation.mjs";

const directory = new URL("../content/site/", import.meta.url);

function checkFields(data, fields, path) {
  assert.deepEqual(Object.keys(data).sort(), fields.map(({ name }) => name).sort(), path);
  for (const field of fields) {
    const value = data[field.name];
    const key = `${path}.${field.name}`;
    if (field.list) assert.ok(Array.isArray(value), key);
    for (const entry of field.list ? value : [value]) {
      assert.equal(typeof entry, field.type, key);
      if (field.type === "object") checkFields(entry, field.fields, key);
      if (field.options) assert.ok(field.options.includes(entry), key);
    }
  }
}

test("every content property has a matching Tina field and every template has a document", () => {
  const files = readdirSync(directory).filter((file) => file.endsWith(".json")).sort();
  assert.deepEqual(files, siteTemplates.map(({ name }) => `${name}.json`).sort());
  for (const file of files) {
    const { _template, ...content } = JSON.parse(readFileSync(new URL(file, directory), "utf8"));
    assert.equal(`${_template}.json`, file);
    const fields = siteTemplates.find(({ name }) => name === _template).fields;
    checkFields(content, fields, _template);
    if (_template === "settings") {
      const phone = fields.find(({ name }) => name === "phone").fields[0];
      const hours = fields.find(({ name }) => name === "hours").fields;
      assert.equal(phone.ui.validate(content.phone.tel), undefined);
      assert.equal(hours[0].ui.validate(content.hours.opens, content), undefined);
      assert.equal(hours[1].ui.validate(content.hours.closes, content), undefined);
    }
    if (_template === "fares") {
      for (const key of fareKeys) assert.equal(fareError(content[key]), undefined, key);
    }
  }
});

test("the Tina editor rejects invalid contact details, hours, and fares", () => {
  const settings = siteTemplates.find(({ name }) => name === "settings").fields;
  const phone = settings.find(({ name }) => name === "phone").fields[0];
  const [opens, closes] = settings.find(({ name }) => name === "hours").fields;
  assert.match(phone.ui.validate("01911678797"), /international phone number/);
  assert.match(opens.ui.validate("9:00"), /24-hour HH:MM/);
  assert.match(closes.ui.validate("08:00", { hours: { opens: "09:00" } }), /later than opening/);
  assert.equal(closes.ui.validate("19:00", { hours: { opens: "09:00" } }), undefined);
  const fares = siteTemplates.find(({ name }) => name === "fares").fields;
  for (const key of fareKeys) {
    const { validate } = fares.find(({ name }) => name === key).ui;
    for (const value of [-25, Infinity, NaN]) assert.match(validate(value), /finite fare/);
    assert.equal(validate(0), undefined);
  }
});

test("shared destinations are single-sourced in settings and must be valid anchors", () => {
  const read = (name) => JSON.parse(readFileSync(new URL(`${name}.json`, directory), "utf8"));
  const settings = siteTemplates.find(({ name }) => name === "settings").fields;
  const links = settings.find(({ name }) => name === "links");
  assert.ok(links, "settings template has a links group");
  for (const field of links.fields) {
    assert.equal(field.ui.validate(read("settings").links[field.name]), undefined, field.name);
    assert.match(field.ui.validate("book"), /section link/);
    assert.match(field.ui.validate("#Book"), /section link/);
    assert.match(field.ui.validate("#"), /section link/);
    assert.equal(field.ui.validate("#book"), undefined);
  }
  assert.equal(anchorError("#how-it-works"), undefined);
});

test("texts that are exactly the same thing appear only once", () => {
  const read = (name) => JSON.parse(readFileSync(new URL(`${name}.json`, directory), "utf8"));
  const hero = siteTemplates.find(({ name }) => name === "hero").fields.map(({ name }) => name);
  // City heading emphasis is settings.location.city; fare labels live on the fares rows.
  for (const removed of ["headingEmphasis", "minimumFareLabel", "baseFareLabel", "areaCountSuffix"]) {
    assert.ok(!hero.includes(removed), `hero.${removed} removed`);
    assert.ok(!(removed in read("hero")), `hero.json ${removed} removed`);
  }
  const coverage = siteTemplates.find(({ name }) => name === "coverage").fields.map(({ name }) => name);
  assert.ok(!coverage.includes("areaCountSuffix"), "coverage.areaCountSuffix removed");
  const leadForm = read("leadForm");
  assert.ok(!("placeholder" in leadForm.fields.time), "time placeholder merged into pickerTrigger");
  assert.equal(leadForm.fields.time.pickerTrigger, "Choose time");
  assert.equal(leadForm.fields.time.amLabel, "AM");
  assert.equal(leadForm.fields.time.pmLabel, "PM");
  assert.equal(leadForm.fields.date.pickerLabel, "Choose date");
  assert.equal(leadForm.fields.date.calendarLabel, "Choose ride date");
});

test("the committed Tina schema lock matches the templates (TinaCloud reindexes only when it changes)", () => {
  const lock = readFileSync(new URL("../tina/tina-lock.json", import.meta.url), "utf8");
  const names = [];
  const collect = (fields) => fields.forEach((field) => { names.push(field.name); if (field.fields) collect(field.fields); });
  siteTemplates.forEach((template) => collect(template.fields));
  for (const name of new Set(names)) {
    assert.ok(lock.includes(`"name":"${name}"`), `tina-lock.json is missing field ${name}; regenerate with pnpm run tina:build`);
  }
  for (const removed of ["headingEmphasis", "minimumFareLabel", "baseFareLabel", "areaCountSuffix"]) {
    assert.ok(!lock.includes(`"name":"${removed}"`), `tina-lock.json still contains removed field ${removed}`);
  }
});

test("changing the canonical contact number changes the formatted number", () => {
  assert.equal(displayPhone("+8801911678797"), "+880 1911-678797");
  assert.equal(displayPhone("+8801712345678"), "+880 1712-345678");
});
