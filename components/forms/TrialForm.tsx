import { Trial } from "@components/models/Trial";
import CountryOptions from "@components/checkout/CountryOptions";
import CheckboxField2 from "@components/ui/form/CheckboxField2";
import InputField2 from "@components/ui/form/InputField2";
import SelectField2 from "@components/ui/form/SelectField2";
import { yupResolver } from "@hookform/resolvers/yup";
import getInitialCountry from "@utils/geo/getInitialCountry";
import trialServer from "@utils/services/trialServer";
import Link from "next/link";
import router from "next/router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";

const schema = yup.object().shape({
  name: yup.string().required(),
  email: yup.string().required().email(),
  jobTitle: yup.string().required(),
  country: yup.string().required("Please select your country"),
  expectedUsers: yup.number().required(),
  phone: yup.string().optional(),
  gdpr: yup.boolean().optional(),
  terms: yup.boolean().optional(),
  timestamp: yup.string().required(),
}).required();

/* The form's card and its section titles on the dark site (K-273). */
const CARD = "rounded-xl border border-line bg-raised p-6 sm:p-10 text-left shadow-2xl"
const SECTION = "pt-8 text-xs font-semibold uppercase tracking-wider text-muted"

export default function TrialForm() {
  const [mounted, setMounted] = useState(false);
  const { register, watch, handleSubmit, formState: { errors } } = useForm<Trial>({
    defaultValues: {
      expectedUsers: 1,
      country: getInitialCountry(),
      timestamp: timestampToday(),
    },
    mode: 'onBlur',
    resolver: yupResolver(schema)
  });

  const terms = watch("terms")

  useEffect(() => {
    setMounted(true);
  }, []);

  async function onSubmit(data: Trial) {
    if (!mounted) return;

    try {
      await trialServer.createTrial(data)
      router.push("/")
    } catch (error) {
      console.error("trial request failed", error)
    }
  }

  if (!mounted) {
    return <div className={CARD}>Loading...</div>;
  }

  return (
    <div className={CARD}>
      <h1 className="text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-ink text-balance">Get Started with Kubernetic Team in minutes</h1>

      <p className="mt-4 text-pretty">After signing up, we will send you a trial license which will be active for 30 days with seats for 10 users.</p>
      <form onSubmit={handleSubmit(onSubmit)}>
        <h2 className={SECTION}>Trial Details</h2>
        <InputField2 errors={errors} register={register} name="name" label="Your Name" required />
        <InputField2 errors={errors} register={register} name="email" label="Company Email" required />
        <InputField2 errors={errors} register={register} name="jobTitle" label="Job Title" required />
        <h2 className={SECTION}>Organization</h2>
        <SelectField2 errors={errors} register={register} name="country" label="Country" required>
          <CountryOptions />
        </SelectField2>
        <SelectField2 errors={errors} register={register} name="expectedUsers" label="Expected Users" required>
          <option value="1">1</option>
          <option value="5">5</option>
          <option value="10">10</option>
          <option value="20">20</option>
          <option value="50">50</option>
          <option value="100+">100+</option>
        </SelectField2>

        <InputField2 errors={errors} register={register} name="phone" label="Phone" />

        <CheckboxField2 register={register} name="gdpr">
          I agree to receive Harbur marketing communications via email. I can always update my preferences later.
        </CheckboxField2>

        <CheckboxField2 register={register} name="terms">
          I agree to the Harbur <Link href="https://harbur.io/privacy/index.html" rel="noopener" target="_blank" className="text-ink border-b border-white/30 border-dotted">Terms of Use & Privacy Policy</Link>.
        </CheckboxField2>

        <input type="hidden" name="form-name" value="enterprise-trial" />
        <button className="mt-8 flex w-full items-center justify-center rounded-lg bg-primary hover:bg-primary-hover px-4 py-3 font-semibold text-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-primary" type="submit" disabled={!terms}>Create Trial</button>
      </form>
    </div>
  )
}
export function timestampToday() {
  const d = new Date();
  return d.toLocaleString("en", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  });
}
