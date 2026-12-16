"use server";
import { redirect } from "next/navigation";
import { db, now } from "./db";
import { queueEmail } from "./orders";

const s = (v: FormDataEntryValue | null, max = 500) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function submitContact(fd: FormData) {
  if (s(fd.get("website"))) redirect("/contact?verzonden=1"); // honeypot
  const name = s(fd.get("name"), 120), email = s(fd.get("email"), 120).toLowerCase(), message = s(fd.get("message"), 3000), order = s(fd.get("order"), 20);
  if (!name || !EMAIL.test(email) || message.length < 5) redirect("/contact?fout=1");
  db().prepare("INSERT INTO contact_messages (name,email,order_number,message,created_at) VALUES (?,?,?,?,?)").run(name, email, order || null, message, now());
  queueEmail(email, "We hebben je bericht ontvangen", `Hoi ${name},\n\nBedankt voor je bericht. We reageren binnen twee werkdagen.\n\nGroet,\nLimolama`);
  redirect("/contact?verzonden=1");
}

export async function submitQuote(fd: FormData) {
  if (s(fd.get("website"))) redirect("/zakelijk?verzonden=1#offerte");
  const company = s(fd.get("company"), 120), name = s(fd.get("name"), 120), email = s(fd.get("email"), 120).toLowerCase();
  if (!company || !name || !EMAIL.test(email)) redirect("/zakelijk?fout=1#offerte");
  const qty = Math.max(0, Math.min(100000, Number(fd.get("quantity")) || 0));
  db().prepare("INSERT INTO quote_requests (company,name,email,phone,product,quantity,deadline,message,names_csv,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)").run(
    company, name, email, s(fd.get("phone"), 30) || null, s(fd.get("product"), 120) || null, qty || null, s(fd.get("deadline"), 10) || null, s(fd.get("message"), 3000) || null, s(fd.get("names_csv"), 20000) || null, now());
  queueEmail(email, "Je offerteaanvraag is binnen", `Hoi ${name},\n\nBedankt voor je aanvraag namens ${company}. Je ontvangt binnen twee werkdagen een voorstel met ontwerp en prijs.\n\nGroet,\nLimolama`);
  redirect("/zakelijk?verzonden=1#offerte");
}

/** Wettelijke herroepingsfunctie (art. 11a Richtlijn 2011/83/EU, zoals gewijzigd door Richtlijn (EU) 2023/2673). */
export async function submitWithdrawal(fd: FormData) {
  const { findOrderForCustomer } = await import("./orders");
  const nr = s(fd.get("nr"), 20).toUpperCase(), email = s(fd.get("email"), 120).toLowerCase(), name = s(fd.get("name"), 120), which = s(fd.get("which"), 1000);
  const o = findOrderForCustomer(nr, email);
  if (!o || !name) redirect(`/herroepen?fout=1&nr=${encodeURIComponent(nr)}`);
  const ts = now();
  db().prepare("INSERT INTO order_events (order_id,status,note,actor,at) VALUES (?,?,?,?,?)").run(o.id, o.status, `HERROEPING ontvangen van ${name}: ${which || "hele bestelling"}`, "klant", ts);
  queueEmail(email, `Bevestiging herroeping · bestelling ${o.number}`, `Hoi ${name},\n\nWe hebben op ${new Date(ts).toLocaleString("nl-NL")} je verklaring ontvangen dat je de overeenkomst herroept voor: ${which || "de hele bestelling"} (bestelling ${o.number}).\n\nLet op: voor producten die volgens jouw specificaties zijn gemaakt (gepersonaliseerd) geldt het herroepingsrecht niet. We nemen binnen twee werkdagen contact met je op over de afhandeling.\n\nGroet,\nLimolama`);
  redirect(`/herroepen?ontvangen=1`);
}
