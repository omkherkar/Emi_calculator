# Northstar EMI Calculator

A small, responsive React loan calculator built with Vite. Enter a principal, annual interest rate, and tenure to see the estimated monthly EMI, total interest, and total amount payable.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Use `npm run build` to create a production build in `dist/`.

## Calculation

For monthly rate `r`, principal `P`, and number of monthly payments `n`:

`EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)`

The zero-interest case is calculated as `P ÷ n`. Inputs are validated in the browser (amount: 1 to 10 billion; rate: 0% to 100%; tenure: above 0 to 50 years). This is an estimate and does not include fees or lender-specific rounding.

## Stack

React, Vite, and Lucide icons. No backend or account is required.
