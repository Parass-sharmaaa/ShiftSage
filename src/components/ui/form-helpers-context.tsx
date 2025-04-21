import * as React from "react";
import { ControllerProps, FieldPath, FieldValues } from "react-hook-form";
import { FormFieldContext } from "./form-contexts";


export function FormField<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>>(
  props: ControllerProps<TFieldValues, TName>
): JSX.Element {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <React.Fragment>
        {/* Controller is rendered here in the main file */}
      </React.Fragment>
    </FormFieldContext.Provider>
  );
}
