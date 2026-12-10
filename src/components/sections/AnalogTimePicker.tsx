"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Clock3, Keyboard } from "lucide-react";
import { formatRideTime } from "@/lib/ride-time";
import { tinaFieldAttr } from "@/lib/tina-field-attr";
import defaultCopy from "../../../content/site/leadForm.json";
import "./AnalogTimePicker.css";

const pad = (n: number) => String(n).padStart(2, "0");

export default function AnalogTimePicker({ value, defaultTime, copy, helper, error, onChange, doc }: {
  value: string;
  defaultTime: string;
  copy: typeof defaultCopy.fields.time;
  helper?: string;
  error?: string;
  onChange: (value: string) => void;
  doc?: unknown;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState("");
  const [mode, setMode] = useState<"hour" | "minute">("hour");
  const [keyboard, setKeyboard] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [keyHour, setKeyHour] = useState("");
  const [keyMinute, setKeyMinute] = useState("");
  const pointerSelected = useRef(false);
  const time = draft || defaultTime;
  const [hour, minute] = time.split(":").map(Number);
  const displayHour = hour % 12 || 12;
  const pm = hour >= 12;
  const selected = mode === "hour" ? displayHour % 12 : minute / 5;
  const angle = selected * 30;

  function open() {
    setDraft(value || defaultTime);
    setMode("hour");
    setKeyboard(false);
    dialog.current?.showModal();
    setIsOpen(true);
  }
  function close() {
    dialog.current?.close();
    setIsOpen(false);
    trigger.current?.focus();
  }
  function changeHour(next: number, nextPm = pm) {
    setDraft(`${pad((next % 12) + (nextPm ? 12 : 0))}:${pad(minute)}`);
  }
  function select(index: number) {
    if (mode === "hour") changeHour(index || 12);
    else setDraft(`${pad(hour)}:${pad(index * 5)}`);
  }
  function pointer(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    if (Math.hypot(x, y) < 15) return;
    select((Math.round((Math.atan2(x, -y) * 180 / Math.PI + 360) / 30) % 12));
    pointerSelected.current = true;
  }
  const keyboardEmpty = keyHour === "" && keyMinute === "";
  const keyboardValid = /^\d{1,2}$/.test(keyHour) && Number(keyHour) >= 1 && Number(keyHour) <= 12 && /^\d{1,2}$/.test(keyMinute) && Number(keyMinute) <= 59;
  function updateKeyboard(nextHour: string, nextMinute: string) {
    setKeyHour(nextHour);
    setKeyMinute(nextMinute);
    if (/^\d{1,2}$/.test(nextHour) && Number(nextHour) >= 1 && Number(nextHour) <= 12 && /^\d{1,2}$/.test(nextMinute) && Number(nextMinute) <= 59) {
      setDraft(`${pad(Number(nextHour) % 12 + (pm ? 12 : 0))}:${pad(Number(nextMinute))}`);
    }
  }
  function setTime() {
    if (keyboard && !keyboardEmpty && !keyboardValid) return;
    const next = keyboard && !keyboardEmpty
      ? `${pad(Number(keyHour) % 12 + (pm ? 12 : 0))}:${pad(Number(keyMinute))}`
      : keyboard ? "" : draft;
    onChange(next);
    close();
  }

  return (
    <div className="analog-field">
      <label htmlFor="ride-time" data-tina-field={tinaFieldAttr(doc, "label")} className="label" data-slot="label">{copy.label} <span aria-hidden="true">*</span></label>
      <button ref={trigger} id="ride-time" type="button" role="combobox" data-time-trigger className="analog-trigger" aria-label={`${copy.label}: ${value ? formatRideTime(value) : copy.pickerTrigger}`} aria-haspopup="dialog" aria-expanded={isOpen} aria-controls="analog-time-dialog" aria-invalid={!!error} aria-describedby={[helper ? "ride-time-selected" : "", error ? "ride-time-error" : ""].filter(Boolean).join(" ") || undefined} onClick={open}>
        <span data-tina-field={tinaFieldAttr(doc, "pickerTrigger")} className={value ? "" : "analog-placeholder"}>{value ? formatRideTime(value) : copy.pickerTrigger}</span><Clock3 size={18} aria-hidden="true" />
      </button>
      {helper && <p id="ride-time-selected" className="text-[15px] text-muted" aria-live="polite">{helper}</p>}
      {error && <p id="ride-time-error" className="text-sm text-danger" role="alert">{error}</p>}
      <dialog ref={dialog} id="analog-time-dialog" data-analog-time-dialog className="analog-dialog" aria-labelledby="analog-title" onCancel={(event) => { event.preventDefault(); close(); }}>
        <div className="analog-content" onKeyDown={(event) => { if (event.key === "Enter" && event.target instanceof HTMLInputElement) event.preventDefault(); }}>
          <h2 id="analog-title" data-tina-field={tinaFieldAttr(doc, "pickerHeading")} className="analog-title">{copy.pickerHeading}</h2>
          <div className="analog-readout">
            <div className="analog-time">
              <button type="button" data-time-mode="hour" aria-label={copy.hourLabel} aria-pressed={mode === "hour"} onClick={() => setMode("hour")}>{pad(displayHour)}</button>
              <span>:</span>
              <button type="button" data-time-mode="minute" aria-label={copy.minuteLabel} aria-pressed={mode === "minute"} onClick={() => setMode("minute")}>{pad(minute)}</button>
            </div>
            <div className="analog-period">
              <button type="button" data-tina-field={tinaFieldAttr(doc, "amLabel")} aria-pressed={!pm} onClick={() => changeHour(displayHour, false)}>{copy.amLabel}</button>
              <button type="button" data-tina-field={tinaFieldAttr(doc, "pmLabel")} aria-pressed={pm} onClick={() => changeHour(displayHour, true)}>{copy.pmLabel}</button>
            </div>
          </div>
          {keyboard ? (
            <div className="analog-keyboard">
              <div className="analog-keyboard-fields">
                <label>{copy.hourLabel}<input data-time-keyboard-hour type="text" inputMode="numeric" maxLength={2} value={keyHour} onChange={(event) => updateKeyboard(event.target.value.replace(/\D/g, ""), keyMinute)} /></label>
                <label>{copy.minuteLabel}<input data-time-keyboard-minute type="text" inputMode="numeric" maxLength={2} value={keyMinute} onChange={(event) => updateKeyboard(keyHour, event.target.value.replace(/\D/g, ""))} /></label>
              </div>
            </div>
          ) : (
            <div className="analog-dial" data-analog-time-dial onPointerDown={(event) => { pointerSelected.current = false; event.currentTarget.setPointerCapture(event.pointerId); pointer(event); }} onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) pointer(event); }} onPointerUp={() => { if (pointerSelected.current && mode === "hour") setMode("minute"); pointerSelected.current = false; }} onPointerCancel={() => { pointerSelected.current = false; }}>
              <div className="analog-hand" style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}><span /></div>
              <div className="analog-pivot" />
              {Array.from({ length: 12 }, (_, index) => {
                const radians = index * Math.PI / 6;
                const number = mode === "hour" ? (index || 12) : index * 5;
                return <button type="button" key={index} className="analog-number" style={{ left: `${Number((50 + 39 * Math.sin(radians)).toFixed(3))}%`, top: `${Number((50 - 39 * Math.cos(radians)).toFixed(3))}%` }} aria-label={`${mode === "hour" ? copy.hourLabel : copy.minuteLabel} ${pad(number)}`} aria-pressed={selected === index} onClick={(event) => { if (event.detail === 0) { select(index); if (mode === "hour") setMode("minute"); } }}>{mode === "hour" ? number : pad(number)}</button>;
              })}
            </div>
          )}
          <div className="analog-actions">
            <button type="button" className="analog-toggle" aria-label={keyboard ? copy.dialLabel : copy.keyboardLabel} onClick={() => { if (!keyboard) { setKeyHour(draft ? pad(displayHour) : ""); setKeyMinute(draft ? pad(minute) : ""); } else if (keyboardValid) { setDraft(`${pad(Number(keyHour) % 12 + (pm ? 12 : 0))}:${pad(Number(keyMinute))}`); } else if (keyboardEmpty) setDraft(""); else return; setKeyboard(!keyboard); }}>{keyboard ? <Clock3 size={21} /> : <Keyboard size={21} />}</button>
            <button type="button" data-tina-field={tinaFieldAttr(doc, "clearLabel")} onClick={() => { setDraft(""); setKeyHour(""); setKeyMinute(""); }}>{copy.clearLabel}</button>
            <button type="button" data-tina-field={tinaFieldAttr(doc, "cancelLabel")} onClick={close}>{copy.cancelLabel}</button>
            <button type="button" data-tina-field={tinaFieldAttr(doc, "setLabel")} className="analog-set" disabled={keyboard && !keyboardEmpty && !keyboardValid} onClick={setTime}>{copy.setLabel}</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
