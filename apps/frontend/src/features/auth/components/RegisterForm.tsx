"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { HugeiconsIcon } from "@hugeicons/react";
import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import {
  registerSchema,
  type RegisterSchema,
} from "@/src/features/auth/schemas/auth.schema";
import { useRegister } from "@/src/features/auth/hooks/useRegister";
import { acceptInvitation } from "@/src/features/auth/apis/auth.api";
import { useMutation } from "@tanstack/react-query";

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("token");
  const invitedEmail = searchParams.get("email") || "";
  const isInviteRegistration = Boolean(inviteToken);
  const registerMutation = useRegister();
  const acceptInviteMutation = useMutation<void, Error, RegisterSchema>({
    mutationFn: (payload) =>
      acceptInvitation({
        token: inviteToken || "",
        name: payload.name,
        password: payload.password,
      }),
    onSuccess() {
      router.push("/login");
    },
  });

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterSchema>({
    defaultValues: {
      organizationName: "",
      name: "",
      email: invitedEmail,
      password: "",
    },
  });

  const onSubmit = (values: RegisterSchema) => {
    const validationSchema = isInviteRegistration
      ? registerSchema.omit({ organizationName: true })
      : registerSchema;
    const result = validationSchema.safeParse(values);

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof RegisterSchema;
        setError(field, { type: "manual", message: issue.message });
      });
      return;
    }

    if (isInviteRegistration) {
      acceptInviteMutation.mutate({
        ...values,
        email: invitedEmail,
      });
      return;
    }

    registerMutation.mutate({
      organizationName: values.organizationName,
      name: values.name,
      email: values.email,
      password: values.password,
    });
  };

  const isSubmitting =
    registerMutation.isPending || acceptInviteMutation.isPending;

  return (
    <>
      <form
        className="flex flex-col gap-5 text-sm"
        onSubmit={handleSubmit(onSubmit)}
      >
        {!isInviteRegistration && (
          <div>
            <label
              htmlFor="Organization Name"
              className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            >
              Organization Name
            </label>
            <input
              id="organizationName"
              type="text"
              placeholder="Acme Inc."
              autoComplete="organizationName"
              {...register("organizationName")}
              className="rounded-none"
            />
            {errors.organizationName && (
              <p className="mt-1 text-sm text-danger">
                {errors.organizationName.message}
              </p>
            )}
          </div>
        )}
        <div>
          <label
            htmlFor="name"
            className="block text-xs font-semibold uppercase tracking-wider  mb-1.5"
          >
            Full Name
          </label>
          <input
            id="name"
            type="text"
            placeholder="Jane Doe"
            autoComplete="name"
            {...register("name")}
            className="rounded-none"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-danger">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold uppercase tracking-wider  mb-1.5"
          >
            Work Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="name@company.com"
            autoComplete="email"
            {...register("email")}
            readOnly={isInviteRegistration}
            className="rounded-none"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-danger">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs font-semibold uppercase tracking-wider  mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="new-password"
              {...register("password")}
              className="rounded-none pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-2 flex items-center justify-center  transition-colors hover:text-current"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <HugeiconsIcon
                icon={showPassword ? ViewOffSlashIcon : ViewIcon}
                size={20}
                color="currentColor"
                strokeWidth={1.5}
              />
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-sm text-danger">
              {errors.password.message}
            </p>
          )}
        </div>
        {registerMutation.isError && (
          <div className="border border-danger-soft bg-danger-soft px-4 py-3 text-sm text-danger">
            {(registerMutation.error as Error)?.message ||
              "Unable to create account."}
          </div>
        )}
        {acceptInviteMutation.isError && (
          <div className="border border-danger-soft bg-danger-soft px-4 py-3 text-sm text-danger">
            {(acceptInviteMutation.error as Error)?.message ||
              "Unable to accept invitation."}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary w-full mt-2 py-2.5 font-medium"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? isInviteRegistration
              ? "Accepting invite…"
              : "Creating account…"
            : isInviteRegistration
              ? "Accept Invite"
              : "Sign Up"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-link hover:text-link-hover hover:underline transition-all"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}
