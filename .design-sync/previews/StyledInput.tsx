import React from 'react';
import { StyledInput } from '@dylan/ui';

const Field = ({ children }: { children: React.ReactNode }) => (
  <div style={{ width: 320 }}>{children}</div>
);

export function Basic() {
  return (
    <Field>
      <StyledInput label="Product name" placeholder="e.g. Reagent kit" defaultValue="Catalase assay kit" />
    </Field>
  );
}

export function WithHelperText() {
  return (
    <Field>
      <StyledInput
        label="Catalog SKU"
        defaultValue="RK-204"
        helperText="Unique identifier shown on invoices."
      />
    </Field>
  );
}

export function ErrorState() {
  return (
    <Field>
      <StyledInput
        label="Email"
        defaultValue="not-an-email"
        error
        helperText="Enter a valid email address."
      />
    </Field>
  );
}

export function Multiline() {
  return (
    <Field>
      <StyledInput
        label="Description"
        multiline
        minRows={3}
        defaultValue="Stabilized enzyme reagent for colorimetric catalase activity measurement."
      />
    </Field>
  );
}
