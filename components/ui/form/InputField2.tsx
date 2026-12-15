import React from "react";
import { DESCRIPTION, ERROR, INFO, LABEL, REQUIRED, CONTROL, controlBorder } from "./fieldStyles";
import { DeepMap, FieldError, UseFormRegister } from "react-hook-form";

export interface InputFieldProps {
  label: string;
  name: string;
  placeholder?: string;
  description?: string;
  info?: string;
  required?: boolean;
  readOnly?: boolean;
  state?: "create" | "view" | "edit";
  register: UseFormRegister<any>;
  errors: DeepMap<any, FieldError>;
}

export default function InputField2({
  label,
  name,
  placeholder,
  description,
  info,
  required = false,
  readOnly = false,
  register,
  errors,
}: InputFieldProps) {
  return (
    <>
      <label htmlFor={name} className={LABEL}>
        {label}
        &nbsp;
        {required && <span className={REQUIRED}>*</span>}
        &nbsp;
        {info && <span data-balloon-length="large" aria-label={info} data-balloon-pos="up" className={INFO}> ?&nbsp;</span>}
      </label>
      <input
        {...register(name)}
        disabled={readOnly}
        required={required}
        name={name}
        placeholder={placeholder}
        id={name}
        className={`${CONTROL} ${controlBorder(!!errors[name])}`}
      />
      {errors[name] && <p className={ERROR}>{errors[name].message}</p>}
      {description && <p className={`mt-1 ${DESCRIPTION}`}>{description}</p>}
    </>
  );
}
