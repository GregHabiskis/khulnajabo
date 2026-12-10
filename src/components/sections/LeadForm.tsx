"use client";

import { Fragment, Suspense, startTransition, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  Button,
  Calendar,
  Card,
  DateField,
  DatePicker,
  FieldError,
  Input,
  Label,
  Link,
  ListBox,
  Popover,
  TextField,
  TimeField,
} from "@heroui/react";
import { I18nProvider } from "@heroui/react/rac";
import { parseDate, parseTime } from "@internationalized/date";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MessageCircle,
  Phone,
} from "lucide-react";
import { sectionId, site as defaultSite, type Site } from "@/config/site";
import { childDoc, tinaFieldAttr } from "@/lib/tina-field-attr";
import type { TinaDocs } from "@/components/Landing";
import { dhakaRideMinute, formatRideTime, isRideTime, rideDaypart, validateRideSchedule } from "@/lib/ride-time";
import RoadTexture from "@/components/RoadTexture";
import defaultCopy from "../../../content/site/leadForm.json";
import AnalogTimePicker from "./AnalogTimePicker";

type Field = "name" | "phone" | "pickup" | "destination" | "date" | "time";
type FormValues = Record<Field, string>;
type FormErrors = Partial<Record<Field, string>>;
type Status = "idle" | "submitting" | "success" | "error";

const emptyValues: FormValues = {
  name: "",
  phone: "",
  pickup: "",
  destination: "",
  date: "",
  time: "",
};

const areaListId = "coverage-areas";
const shipMyFormEndpoint = "https://shipmyform.com/f/frm_MZnvTrBopjCcXYd3Y8ks";
const desktopTimeQuery = "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (not (any-pointer: coarse))";

function subscribeDesktopTime(callback: () => void) {
  const query = window.matchMedia(desktopTimeQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function isDesktopTime() {
  return window.matchMedia(desktopTimeQuery).matches;
}

function formatText(template: string, values: Record<string, string>) {
  return template.replace(/\{([a-zA-Z]+)\}/g, (token, key: string) =>
    Object.hasOwn(values, key) ? values[key] : token,
  );
}

function renderText(template: string, values: Record<string, ReactNode>) {
  return template.split(/(\{[a-zA-Z]+\})/g).map((part, index) => {
    const key = part.slice(1, -1);
    return part.startsWith("{") && part.endsWith("}") && Object.hasOwn(values, key)
      ? <Fragment key={index}>{values[key]}</Fragment>
      : part;
  });
}

function DateFieldFallback({ label }: { label: string }) {
  return (
    <div className="date-picker w-full" data-required="true">
      <span className="label" data-slot="label">
        {label}
      </span>
      <div
        className="date-input-group date-input-group--full-width date-input-group--primary h-[52px] rounded-medium"
        data-slot="date-input-group"
      >
        <div
          className="date-input-group__input px-3 text-muted"
          data-slot="date-input-group-input"
        >
          dd/mm/yyyy
        </div>
      </div>
    </div>
  );
}

function formatFieldDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  return `${date.toLocaleDateString("en-GB", { weekday: "long" })}, ${date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
  })}`;
}

function TimeChoices({
  value,
  opens,
  closes,
  serviceHoursLabel,
  copy,
  onChange,
  onDone,
  doc,
}: {
  value: string;
  opens: string;
  closes: string;
  serviceHoursLabel: string;
  copy: typeof defaultCopy.fields.time;
  onChange: (value: string) => void;
  onDone: () => void;
  doc?: unknown;
}) {
  const valid = /^\d{2}:\d{2}$/.test(value) && value >= opens && value <= closes;
  const firstHour = Number(opens.slice(0, 2));
  const lastHour = Number(closes.slice(0, 2));
  const pad = (number: number) => String(number).padStart(2, "0");
  const minutesForHour = (hour: number) => Array.from({ length: 12 }, (_, index) => `${pad(hour)}:${pad(index * 5)}`)
    .filter((time) => time >= opens && time <= closes);
  const hours = Array.from({ length: lastHour - firstHour + 1 }, (_, index) => firstHour + index)
    .filter((hour) => minutesForHour(hour).length > 0);
  const selected = valid ? value : minutesForHour(hours[0] ?? firstHour)[0];
  const [hour, minute] = (selected ?? opens).split(":").map(Number);
  const minutes = minutesForHour(hour);

  function changeHour(nextHour: number) {
    const next = `${pad(nextHour)}:${pad(minute)}`;
    const options = minutesForHour(nextHour);
    const choice = options.find((time) => time >= next) ?? options.at(-1);
    if (choice) onChange(choice);
  }

  return (
    <Popover.Dialog className="outline-none">
      <Popover.Heading data-tina-field={tinaFieldAttr(doc, "pickerHeading")} className="mb-1 text-base font-semibold">{copy.pickerHeading}</Popover.Heading>
      <p className="mb-4 text-sm text-muted">
        {serviceHoursLabel}
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5 text-sm font-medium">
          <span data-tina-field={tinaFieldAttr(doc, "hourLabel")}>{copy.hourLabel}</span>
          <ListBox
            aria-label={copy.hourLabel}
            data-time-hours
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[String(hour)]}
            onSelectionChange={(keys) => {
              if (keys !== "all") {
                const key = keys.values().next().value;
                if (key !== undefined) changeHour(Number(key));
              }
            }}
            className="h-52 space-y-1 overflow-y-auto rounded-medium bg-content2/40 p-2 outline-none [scrollbar-width:none]"
          >
            {hours.map((item) => (
              <ListBox.Item id={String(item)} key={item} textValue={`${pad(item % 12 || 12)} ${item < 12 ? copy.amLabel : copy.pmLabel}`} className="flex min-h-8 items-center rounded-medium px-2 py-1.5 text-sm data-[selected=true]:bg-primary/15 data-[selected=true]:font-semibold data-[selected=true]:text-primary">
                {pad(item % 12 || 12)} {item < 12 ? copy.amLabel : copy.pmLabel}
              </ListBox.Item>
            ))}
          </ListBox>
        </div>
        <div className="grid gap-1.5 text-sm font-medium">
          <span data-tina-field={tinaFieldAttr(doc, "minuteLabel")}>{copy.minuteLabel}</span>
          <ListBox
            aria-label={copy.minuteLabel}
            data-time-minutes
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={selected && minutes.includes(selected) ? [selected] : []}
            onSelectionChange={(keys) => {
              if (keys !== "all") {
                const key = keys.values().next().value;
                if (key !== undefined) onChange(String(key));
              }
            }}
            className="h-52 space-y-1 overflow-y-auto rounded-medium bg-content2/40 p-2 outline-none [scrollbar-width:none]"
          >
            {minutes.map((time) => (
              <ListBox.Item id={time} key={time} textValue={time.slice(3)} className="flex min-h-8 items-center rounded-medium px-2 py-1.5 text-sm data-[selected=true]:bg-primary/15 data-[selected=true]:font-semibold data-[selected=true]:text-primary">
                {time.slice(3)}
              </ListBox.Item>
            ))}
          </ListBox>
        </div>
      </div>
      <Button
        type="button"
        data-tina-field={tinaFieldAttr(doc, "doneLabel")}
        className="mt-4 w-full rounded-medium bg-primary text-primary-foreground"
        onPress={() => {
          if (!valid && selected) onChange(selected);
          onDone();
        }}
      >
        {copy.doneLabel}
      </Button>
    </Popover.Dialog>
  );
}

function validate(values: FormValues, copy: typeof defaultCopy, site: Site): FormErrors {
  const errors: FormErrors = {};
  const name = values.name.trim();
  const phone = values.phone.replace(/[\s-]/g, "");
  const pickup = values.pickup.trim();
  const destination = values.destination.trim();

  if (!name) {
    errors.name = copy.fields.name.requiredMessage;
  } else if (name.length < 2) {
    errors.name = copy.fields.name.invalidMessage;
  }

  if (!phone) {
    errors.phone = copy.fields.phone.requiredMessage;
  } else if (!/^(?:\+88)?01\d{9}$/.test(phone)) {
    errors.phone = copy.fields.phone.invalidMessage;
  }

  if (!pickup) {
    errors.pickup = copy.fields.pickup.requiredMessage;
  } else if (pickup.length < 2) {
    errors.pickup = copy.fields.pickup.invalidMessage;
  }

  if (!destination) {
    errors.destination = copy.fields.destination.requiredMessage;
  } else if (destination.length < 2) {
    errors.destination = copy.fields.destination.invalidMessage;
  }

  const scheduleError = validateRideSchedule(values.date, values.time, site.serviceHours);
  if (!values.date) {
    errors.date = copy.fields.date.requiredMessage;
  } else if (scheduleError === "date") {
    errors.date = copy.fields.date.invalidMessage;
  }

  if (!values.time) {
    errors.time = copy.fields.time.requiredMessage;
  } else if (!isRideTime(values.time, site.serviceHours)) {
    errors.time = formatText(copy.fields.time.invalidTemplate, {
      serviceHours: site.serviceHours.label,
    });
  } else if (scheduleError === "past") {
    errors.time = copy.fields.time.pastMessage;
  }

  return errors;
}

export default function LeadForm({
  copy = defaultCopy,
  site = defaultSite,
  preview = false,
  tinaDocs,
}: { copy?: typeof defaultCopy; site?: Site; preview?: boolean; tinaDocs?: TinaDocs } = {}) {
  const doc = tinaDocs?.leadForm;
  const settings = tinaDocs?.settings;
  const settingsLabels = childDoc(settings, "labels");
  const settingsPhone = childDoc(settings, "phone");
  const fieldDocs = childDoc(doc, "fields");
  const timeDoc = childDoc(fieldDocs, "time");
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [validatedFields, setValidatedFields] = useState<Field[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [submitted, setSubmitted] = useState<FormValues | null>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const submittingRef = useRef(false);
  const [today, setToday] = useState<string | null>(null);
  const [timeOpen, setTimeOpen] = useState(false);
  const desktopTime = useSyncExternalStore(subscribeDesktopTime, isDesktopTime, () => false);
  const hasValidTime = isRideTime(values.time, site.serviceHours);
  const invalidSelectedTime = values.time !== "" && !hasValidTime;
  const errors = validatedFields.length || invalidSelectedTime ? validate(values, copy, site) : {};
  const visibleError = (field: Field) =>
    validatedFields.includes(field) || (field === "time" && invalidSelectedTime)
      ? errors[field]
      : undefined;

  useEffect(() => {
    const refreshToday = () => startTransition(() => setToday(dhakaRideMinute().date));
    refreshToday();
    const timer = window.setInterval(refreshToday, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
    if (status === "error") errorRef.current?.focus();
  }, [status]);

  function update(field: Field, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setValidatedFields((current) => current.filter((key) => key !== field));
    if (status === "error") setStatus("idle");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    const formData = new FormData(event.currentTarget);

    const nextErrors = validate(values, copy, site);
    setValidatedFields(Object.keys(emptyValues) as Field[]);

    const firstError = (Object.keys(nextErrors) as Field[])[0];
    if (firstError) {
      setStatus("idle");
      const target = document.getElementById(`ride-${firstError}`);
      if (firstError === "date" || (firstError === "time" && desktopTime)) {
        target?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus();
      } else {
        target?.focus();
      }

      return;
    }

    if (preview) {
      setSubmitted({ ...values });
      setStatus("success");
      return;
    }

    submittingRef.current = true;
    setStatus("submitting");

    const body = new URLSearchParams({
      name: values.name.trim(),
      phone: values.phone.replace(/[\s-]/g, ""),
      pickup: values.pickup.trim(),
      destination: values.destination.trim(),
      date: values.date,
      time: formatRideTime(values.time),
      _gotcha: String(formData.get("_gotcha") ?? ""),
    });

    try {
      const response = await fetch(shipMyFormEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });

      if (!response.ok) throw new Error("Request failed");

      setSubmitted({ ...values });
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      submittingRef.current = false;
    }
  }

  function resetForm() {
    setValues(emptyValues);
    setValidatedFields([]);
    setSubmitted(null);
    setStatus("idle");
  }

  const daypart = rideDaypart(values.time, site.serviceHours) as keyof typeof copy.dayparts | null;

  return (
    <section
      id={sectionId(site.links.book)}
      aria-labelledby="book-title"
      className="luxe-dark relative isolate bg-ink text-dark-ink"
    >
      <RoadTexture crop="booking" />
      <div className="section-shell relative grid gap-10 pb-12 lg:grid-cols-12 lg:items-center lg:gap-16">
        <div className="lg:col-span-5">
          <h2
            id="book-title"
            data-tina-field={tinaFieldAttr(doc, "heading")}
            className="luxe-heading"
          >
            {copy.heading}
          </h2>
          <p data-tina-field={tinaFieldAttr(doc, "description")} className="luxe-body mt-4 max-w-md text-dark-muted">
            {copy.description}
          </p>
          <p data-tina-field={tinaFieldAttr(doc, "serviceHoursTemplate")} className="mt-5 text-base text-dark-muted">
            {formatText(copy.serviceHoursTemplate, { serviceHours: site.serviceHours.label })}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={site.phone.call} data-tina-field={tinaFieldAttr(settingsLabels, "call")} className="inline-flex h-[52px] items-center gap-2 rounded-medium border border-dark-muted px-5 text-sm font-medium text-dark-ink no-underline hover:bg-plum hover:no-underline">
              <Phone className="size-4" aria-hidden="true" /> {site.labels.call}
            </Link>
            <Link href={site.phone.whatsapp} data-tina-field={tinaFieldAttr(settingsLabels, "whatsapp")} target="_blank" rel="noopener noreferrer" className="inline-flex h-[52px] items-center gap-2 rounded-medium border border-dark-muted px-5 text-sm font-medium text-dark-ink no-underline hover:bg-plum hover:no-underline">
              <MessageCircle className="size-4" aria-hidden="true" /> {site.labels.whatsapp}
            </Link>
          </div>
        </div>

        <Card className="luxe-form min-w-0 gap-0 rounded-luxe border-0 bg-paper p-6 text-light-ink shadow-violet md:p-8 lg:col-span-7">
          {status === "success" && submitted ? (
            <div
              ref={successRef}
              tabIndex={-1}
              role="status"
              className="outline-none"
            >
              <span className="flex size-12 items-center justify-center rounded-medium bg-content2 text-primary">
                <CheckCircle2 className="size-6" aria-hidden="true" />
              </span>
              <h3 data-tina-field={tinaFieldAttr(doc, "successHeading")} className="mt-5 text-xl font-semibold tracking-tight">
                {copy.successHeading}
              </h3>
              <p data-tina-field={tinaFieldAttr(doc, "successTemplate")} className="mt-2 text-[15px] leading-6 text-light-muted">
                {formatText(copy.successTemplate, { phone: submitted.phone })}
              </p>
              <p data-tina-field={tinaFieldAttr(doc, "scheduleTemplate")} className="mt-3 text-[15px] text-light-muted">
                {formatText(copy.scheduleTemplate, {
                  date: formatFieldDate(submitted.date),
                  time: formatRideTime(submitted.time),
                })}
              </p>
              <Button variant="ghost" data-tina-field={tinaFieldAttr(doc, "resetLabel")} className="mt-5 min-h-11 px-0 font-medium text-primary" onPress={resetForm}>
                {copy.resetLabel}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div hidden aria-hidden="true">
                <label htmlFor="_gotcha">Leave this field empty</label>
                <input id="_gotcha" name="_gotcha" tabIndex={-1} autoComplete="off" />
              </div>
              <div>
                <h3 data-tina-field={tinaFieldAttr(doc, "formHeading")} className="text-lg font-semibold tracking-tight">
                  {copy.formHeading}
                </h3>
                <p data-tina-field={tinaFieldAttr(doc, "requiredNotice")} className="mt-1 text-[15px] text-light-muted">{copy.requiredNotice}</p>
              </div>

              {status === "error" ? (
                <div
                  ref={errorRef}
                  tabIndex={-1}
                  role="alert"
                  className="mt-5 flex gap-3 rounded-medium border border-danger/25 bg-danger-soft p-4 outline-none"
                >
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0 text-danger"
                    aria-hidden="true"
                  />
                  <div>
                    <p data-tina-field={tinaFieldAttr(doc, "errorHeading")} className="text-[15px] font-medium text-danger-soft-foreground">
                      {copy.errorHeading}
                    </p>
                    <p data-tina-field={tinaFieldAttr(doc, "errorTemplate")} className="mt-1 text-[15px] leading-6 text-danger-soft-foreground">
                      {renderText(copy.errorTemplate, {
                        phone: (
                          <a
                            href={site.phone.call}
                            data-tina-field={tinaFieldAttr(settingsPhone, "tel")}
                            className="inline-flex min-h-11 max-w-full items-center break-all align-middle font-medium underline underline-offset-4"
                          >
                            {site.phone.display}
                          </a>
                        ),
                      })}
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <TextField
                  className="min-w-0 lg:col-span-2"
                  name="name"
                  isRequired
                  isInvalid={Boolean(visibleError("name"))}
                >
                  <Label htmlFor="ride-name" data-tina-field={tinaFieldAttr(childDoc(fieldDocs, "name"), "label")}>{copy.fields.name.label}</Label>
                  <Input
                    className="h-[52px] rounded-medium"
                    id="ride-name"
                    maxLength={120}
                    placeholder={copy.fields.name.placeholder}
                    autoComplete="name"
                    value={values.name}
                    onChange={(event) => update("name", event.target.value)}
                  />
                  <FieldError>{visibleError("name")}</FieldError>
                </TextField>
                <TextField
                  className="min-w-0 lg:col-span-2"
                  name="phone"
                  type="tel"
                  isRequired
                  isInvalid={Boolean(visibleError("phone"))}
                >
                  <Label htmlFor="ride-phone" data-tina-field={tinaFieldAttr(childDoc(fieldDocs, "phone"), "label")}>{copy.fields.phone.label}</Label>
                  <Input
                    className="h-[52px] rounded-medium"
                    id="ride-phone"
                    type="tel"
                    inputMode="tel"
                    placeholder={copy.fields.phone.placeholder}
                    autoComplete="tel"
                    value={values.phone}
                    onChange={(event) => update("phone", event.target.value)}
                  />
                  <FieldError>{visibleError("phone")}</FieldError>
                </TextField>

                <TextField
                  className="min-w-0 lg:col-span-2"
                  name="pickup"
                  isRequired
                  isInvalid={Boolean(visibleError("pickup"))}
                >
                  <Label htmlFor="ride-pickup" data-tina-field={tinaFieldAttr(childDoc(fieldDocs, "pickup"), "label")}>{copy.fields.pickup.label}</Label>
                  <Input
                    className="h-[52px] rounded-medium"
                    id="ride-pickup"
                    maxLength={120}
                    placeholder={copy.fields.pickup.placeholder}
                    list={areaListId}
                    value={values.pickup}
                    onChange={(event) => update("pickup", event.target.value)}
                  />
                  <FieldError>{visibleError("pickup")}</FieldError>
                </TextField>

                <TextField
                  className="min-w-0 lg:col-span-2"
                  name="destination"
                  isRequired
                  isInvalid={Boolean(visibleError("destination"))}
                >
                  <Label htmlFor="ride-destination" data-tina-field={tinaFieldAttr(childDoc(fieldDocs, "destination"), "label")}>{copy.fields.destination.label}</Label>
                  <Input
                    className="h-[52px] rounded-medium"
                    id="ride-destination"
                    maxLength={120}
                    placeholder={copy.fields.destination.placeholder}
                    list={areaListId}
                    value={values.destination}
                    onChange={(event) =>
                      update("destination", event.target.value)
                    }
                  />
                  <FieldError>{visibleError("destination")}</FieldError>
                </TextField>

                <div className="min-w-0">
                  <Suspense fallback={<DateFieldFallback label={copy.fields.date.label} />}>
                  <I18nProvider locale="en-GB">
                  <DatePicker
                    name="date"
                    isRequired
                    className="w-full"
                    isInvalid={Boolean(visibleError("date"))}
                    minValue={today ? parseDate(today) : undefined}
                    value={values.date ? parseDate(values.date) : null}
                    onChange={(date) => update("date", date?.toString() ?? "")}
                  >
                    <Label data-tina-field={tinaFieldAttr(childDoc(fieldDocs, "date"), "label")}>{copy.fields.date.label}</Label>
                    <DateField.Group id="ride-date" fullWidth className="h-[52px] rounded-medium">
                      <DateField.Input aria-describedby={values.date ? "ride-date-selected" : undefined}>
                        {(segment) => <DateField.Segment segment={segment} />}
                      </DateField.Input>
                      <DateField.Suffix>
                        <DatePicker.Trigger aria-label={copy.fields.date.pickerLabel}>
                          <DatePicker.TriggerIndicator />
                        </DatePicker.Trigger>
                      </DateField.Suffix>
                    </DateField.Group>
                      {values.date ? (
                        <p id="ride-date-selected" className="text-[15px] text-muted" aria-live="polite">
                          {formatFieldDate(values.date)}
                        </p>
                      ) : null}
                    <FieldError>{visibleError("date")}</FieldError>
                    <DatePicker.Popover>
                      <Calendar aria-label={copy.fields.date.calendarLabel} minValue={today ? parseDate(today) : undefined}>
                        <Calendar.Header>
                          <Calendar.YearPickerTrigger>
                            <Calendar.YearPickerTriggerHeading />
                            <Calendar.YearPickerTriggerIndicator />
                          </Calendar.YearPickerTrigger>
                          <Calendar.NavButton slot="previous" />
                          <Calendar.NavButton slot="next" />
                        </Calendar.Header>
                        <Calendar.Grid>
                          <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
                          <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
                        </Calendar.Grid>
                        <Calendar.YearPickerGrid>
                          <Calendar.YearPickerGridBody>{({ year }) => <Calendar.YearPickerCell year={year} />}</Calendar.YearPickerGridBody>
                        </Calendar.YearPickerGrid>
                      </Calendar>
                    </DatePicker.Popover>
                  </DatePicker>
                  </I18nProvider>
                  </Suspense>
                </div>
                {desktopTime ? (
                  <I18nProvider locale="en-GB">
                    <TimeField
                      className="min-w-0"
                      name="time"
                      isRequired
                      isInvalid={Boolean(visibleError("time"))}
                      value={values.time ? parseTime(values.time) : null}
                      onChange={(time) => update("time", time ? time.toString().slice(0, 5) : "")}
                      granularity="minute"
                      hourCycle={12}
                    >
                      <Label data-tina-field={tinaFieldAttr(timeDoc, "label")}>{copy.fields.time.label}</Label>
                      <TimeField.Group id="ride-time" fullWidth className="h-[52px] rounded-medium">
                        <TimeField.Input aria-describedby={hasValidTime && daypart ? "ride-time-selected" : undefined}>
                          {(segment) => <TimeField.Segment segment={segment} />}
                        </TimeField.Input>
                        <TimeField.Suffix className="pointer-events-auto">
                          <Popover isOpen={timeOpen} onOpenChange={setTimeOpen}>
                            <Button
                              type="button"
                              isIconOnly
                              variant="ghost"
                              aria-label={copy.fields.time.pickerTrigger}
                              data-time-trigger
                              className="size-10 min-w-0 rounded-medium text-muted"
                            >
                              <Clock3 className="size-4" aria-hidden="true" />
                            </Button>
                            <Popover.Content placement="bottom end" className="w-64">
                              <TimeChoices
                                value={values.time}
                                opens={site.serviceHours.opens}
                                closes={site.serviceHours.closes}
                                serviceHoursLabel={site.serviceHours.label}
                                copy={copy.fields.time}
                                doc={timeDoc}
                                onChange={(time) => update("time", time)}
                                onDone={() => setTimeOpen(false)}
                              />
                            </Popover.Content>
                          </Popover>
                        </TimeField.Suffix>
                      </TimeField.Group>
                      {hasValidTime && daypart ? (
                        <p id="ride-time-selected" className="text-[15px] text-muted" aria-live="polite">
                          <span data-tina-field={tinaFieldAttr(childDoc(doc, "dayparts"), daypart)}>{copy.dayparts[daypart]}</span>
                        </p>
                      ) : null}
                      <FieldError>{visibleError("time")}</FieldError>
                    </TimeField>
                  </I18nProvider>
                ) : (
                <AnalogTimePicker
                  value={values.time}
                  defaultTime={site.serviceHours.opens}
                  copy={copy.fields.time}
                  doc={timeDoc}
                  helper={hasValidTime && daypart ? copy.dayparts[daypart] : undefined}
                  error={visibleError("time")}
                  onChange={(time) => update("time", time)}
                />
                )}
              </div>

              <datalist id={areaListId}>
                {site.serviceAreas.map((area) => (
                  <option key={area} value={area} />
                ))}
              </datalist>

              <Button
                data-tina-field={tinaFieldAttr(doc, status === "submitting" ? "submittingLabel" : "submitLabel")}
                type="submit"
                size="lg"
                fullWidth
                isDisabled={status === "submitting"}
                className="mt-6 min-h-14 rounded-medium bg-primary font-medium text-primary-foreground"
              >
                {status === "submitting" ? (
                  <>
                    <LoaderCircle
                      className="size-4 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    {copy.submittingLabel}
                  </>
                ) : (
                  <>
                    {copy.submitLabel}
                  </>
                )}
              </Button>


            </form>
          )}
        </Card>
      </div>
    </section>
  );
}
