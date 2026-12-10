# SGDS Component Library

This folder contains the first reusable React primitives for the Shivasha Global Design System.

## Files

- `components.jsx` — Button, TextField, Card, Badge, Alert and DataTable.
- `components.css` — isolated component styles using SGDS variables.
- `tokens.css` — CSS custom properties aligned with `design-system/tokens.json`.
- `index.js` — public component exports.

## Usage

Import the components from this folder and import the stylesheet once in the consuming application entry point:

```jsx
import { Button, TextField, Card, Badge, Alert, DataTable } from "./design-system";
import "./design-system/components.css";

function Example() {
  return (
    <Card title="Employee overview" description="Current team status">
      <Badge variant="success">Active</Badge>
      <TextField name="employeeName" label="Employee name" required />
      <Alert variant="info" title="Information">Changes are saved by the parent form.</Alert>
      <Button type="submit">Save employee</Button>
    </Card>
  );
}
```

## Contracts

- Components are presentational; data fetching, validation rules and authorization remain in the consuming application.
- Button variants: `primary`, `secondary`, `outline`, `danger`; sizes: `compact`, `default`, `comfortable`.
- TextField accepts standard input props plus `label`, `hint` and `error`.
- DataTable accepts `columns` with `key`, `header`, optional `render`; `rows`; optional `getRowKey`, `caption` and `emptyMessage`.
- Keep interactive labels visible, preserve keyboard focus, and test contrast in each consuming theme.
- These primitives are not yet wired into every Shivasha application. Integrate and regression-test one product at a time.
