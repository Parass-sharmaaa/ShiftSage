// Extracted non-component exports from form-helpers-context.tsx for Fast Refresh compliance
import * as React from "react";
import { useFormContext } from "react-hook-form";
import { FormFieldContext, FormItemContext } from "./form-contexts";

export function useFormField() {
  const fieldContext = React.useContext(FormFieldContext);
  if (!fieldContext || !("name" in fieldContext)) {
    throw new Error("useFormField must be used within a <FormField> context");
  }
  const itemContext = React.useContext(FormItemContext);
  if (!itemContext || !("id" in itemContext)) {
    throw new Error("useFormField must be used within a <FormItem> context");
  }
  const { getFieldState, formState } = useFormContext();
  const fieldState = getFieldState(fieldContext.name, formState);
  const { id } = itemContext;
  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  };
}
