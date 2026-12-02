"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { FormFeedback } from "@/components/form-feedback";
import { UserAccountTypeFields, type UserFormOptions } from "@/components/user-account-fields";
import {
  Button,
  Field,
  controlClass,
  controlClassWithError,
  emailInputProps,
  emailValidation,
  mobileInputProps,
  mobileValidation,
  requiredRule,
} from "@/components/ui";
import { usePost } from "@/components/use-post";
import { ROLE_LABELS } from "@/lib/permissions";
import { toast } from "@/components/toast";

const USER_CREATE_ROLES = ["employee", "customer", "supplier"] as const;

type FormValues = {
  name: string;
  email: string;
  phone: string;
  password?: string;
  roleCode: (typeof USER_CREATE_ROLES)[number];
  staffRoleCode: string;
  employeeCode: string;
  designationId: string;
  newDesignation: string;
  departmentId: string;
  shiftId: string;
  supervisorId: string;
  addressLine: string;
};

export function UserCreateForm({ options }: { options: UserFormOptions }) {
  const { post, error, success, pending } = usePost();
  const [visible, setVisible] = useState(false);
  const form = useForm<FormValues>({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: undefined,
      roleCode: "employee",
      staffRoleCode: "operator",
      employeeCode: "",
      designationId: "",
      newDesignation: "",
      departmentId: "",
      shiftId: "",
      supervisorId: "",
      addressLine: "",
    },
  });
  const roleCode = useWatch({ control: form.control, name: "roleCode" });
  const {
    formState: { errors },
  } = form;

  return (
    <form
      className="grid gap-4 md:grid-cols-2"
      noValidate
      onSubmit={form.handleSubmit(
        (values) =>
          post(
            "/api/v1/users",
            {
              ...values,
              designationId: undefined,
              departmentId: values.departmentId || undefined,
              shiftId: values.shiftId || undefined,
              supervisorId:
                values.roleCode === "employee" && values.supervisorId
                  ? values.supervisorId
                  : undefined,
              newDesignation: values.newDesignation?.trim() || undefined,
              employeeCode: values.employeeCode || undefined,
              addressLine: values.roleCode === "supplier" ? values.addressLine || undefined : undefined,
            },
            {
              redirectTo: "/users",
              successMessage: "User created successfully.",
            },
          ),
        () => toast.error("Please fill all required fields."),
      )}
    >
      <Field label="Name" required error={errors.name?.message}>
        <input
          className={controlClassWithError(Boolean(errors.name))}
          aria-invalid={Boolean(errors.name)}
          {...form.register("name", requiredRule("name"))}
        />
      </Field>
      <Field label="Email" required error={errors.email?.message}>
        <input
          className={controlClassWithError(Boolean(errors.email))}
          {...emailInputProps}
          autoComplete="off"
          aria-invalid={Boolean(errors.email)}
          {...form.register("email", {
            ...requiredRule("email"),
            ...emailValidation,
          })}
        />
      </Field>
      <Field label="Phone" error={errors.phone?.message}>
        <input
          className={controlClassWithError(Boolean(errors.phone))}
          {...mobileInputProps}
          autoComplete="off"
          {...form.register("phone", mobileValidation)}
        />
      </Field>
      <Field label="Account type" required error={errors.roleCode?.message}>
        <select
          className={controlClassWithError(Boolean(errors.roleCode))}
          aria-invalid={Boolean(errors.roleCode)}
          {...form.register("roleCode", requiredRule("account type"))}
        >
          {USER_CREATE_ROLES.map((code) => (
            <option key={code} value={code}>
              {ROLE_LABELS[code] ?? code}
            </option>
          ))}
        </select>
      </Field>
      {roleCode === "employee" && (
        <Field label="Password" required error={errors.password?.message}>
          <div className="flex gap-2">
            <input
              className={controlClassWithError(Boolean(errors.password))}
              type={visible ? "text" : "password"}
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              {...form.register("password", {
                validate: (value) =>
                  roleCode !== "employee" ||
                  (Boolean(value) && value!.length >= 8) ||
                  "Please fill the password (min 8 characters).",
              })}
            />
            <button type="button" className="cursor-pointer btn-ghost shrink-0" onClick={() => setVisible((v) => !v)}>
              {visible ? "Hide" : "Show"}
            </button>
          </div>
        </Field>
      )}
      <UserAccountTypeFields control={form.control} register={form.register} options={options} />
      <div className="md:col-span-2 space-y-3">
        <FormFeedback error={error} success={success} />
        <Button type="submit" pending={pending}>
          Create user
        </Button>
      </div>
    </form>
  );
}
