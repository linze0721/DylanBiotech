// src/components/auth/PasswordField.tsx

import type React from "react";
import { useState } from "react";
import { Controller } from "react-hook-form";
import { Visibility, VisibilityOff, LockOutlined } from "@mui/icons-material";

interface BaseProps {
  label: string;
  error?: boolean;
  helperText?: string;
  autoComplete?: string;
  sx?: any; // kept for backward compat but unused
}

interface HookFormProps extends BaseProps {
  name: string;
  control: any;
}

interface ControlledProps extends BaseProps {
  value: string;
  onChange: (value: string) => void;
}

type PasswordFieldProps = HookFormProps | ControlledProps;

export const PasswordField: React.FC<PasswordFieldProps> = (props) => {
  const [showPassword, setShowPassword] = useState(false);

  const inputClasses = `w-full pl-10 pr-12 py-3 border rounded-lg text-sm transition-all duration-300
    focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-500
    hover:-translate-y-0.5 hover:shadow-md
    ${props.error ? "border-red-400 focus:ring-red-300" : "border-gray-300"}`;

  const renderInput = (value: string, onChange: (val: string) => void) => (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{props.label}</label>
      <div className="relative">
        {/* Start Icon */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <LockOutlined fontSize="small" />
        </div>

        <input
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={props.autoComplete ?? "current-password"}
          className={inputClasses}
          placeholder={props.label}
        />

        {/* Toggle Visibility Button */}
        <button
          type="button"
          aria-label="toggle password visibility"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
        </button>
      </div>
      {props.helperText && (
        <p className={`text-xs mt-1 ${props.error ? "text-red-500" : "text-gray-500"}`}>
          {props.helperText}
        </p>
      )}
    </div>
  );

  if ('control' in props) {
    return (
      <Controller
        name={props.name}
        control={props.control}
        render={({ field }) => renderInput(field.value, field.onChange)}
      />
    );
  } else {
    return renderInput(props.value, props.onChange);
  }
};