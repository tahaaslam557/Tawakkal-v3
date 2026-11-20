
"use strict";

const form = document.querySelector("#wholesale-form");
const result = document.querySelector("#wholesale-result");
const summary = document.querySelector("#wholesale-summary");
const status = document.querySelector("#wholesale-status");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const value = (key) => data.get(key).trim();
  summary.value = [
    "Wholesale seafood enquiry",
    "Business: " + value("business"),
    "Contact: " + value("contact"),
    "Phone: " + value("phone"),
    "Seafood and cuts: " + value("products"),
    "Estimated weight: " + value("weight") + " kg",
    "Preferred date: " + (value("date") || "Flexible"),
    "Area or pickup: " + value("fulfilment"),
  ].join("\n");
  result.hidden = false;
  status.textContent = "Your enquiry is ready to copy.";
  summary.focus();
});

document.querySelector("#copy-enquiry").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(summary.value);
    status.textContent = "Enquiry copied.";
  } catch {
    summary.focus();
    summary.select();
    status.textContent = "Enquiry selected. Use your device’s copy command.";
  }
});
