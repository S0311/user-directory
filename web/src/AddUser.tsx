import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { createUser, type UserInput } from "./api";

type FormValues = {
  name: string;
  age: string;
  city: string;
  state: string;
  pincode: string;
};

function AddUser() {
  const navigate = useNavigate();
  const [apiError, setApiError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: "",
      age: "",
      city: "",
      state: "",
      pincode: "",
    },
    mode: "onBlur",
  });

  async function submit(values: FormValues) {
    const input: UserInput = {
      name: values.name,
      age: Number(values.age),
      city: values.city,
      state: values.state,
      pincode: values.pincode,
    };

    setApiError("");
    try {
      await createUser(input);
      navigate("/users", { state: { toast: "User added successfully." } });
    } catch (reason) {
      setApiError(reason instanceof Error ? reason.message : "Unable to save this user.");
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">DIRECTORY / NEW</p>
          <h1>Add a person</h1>
          <p className="subtitle">Enter the details below to add someone to your directory.</p>
        </div>
      </div>
      <section className="card form-card">
        <form onSubmit={handleSubmit(submit)} noValidate>
          <div className="form-section-heading">
            <span className="section-icon" aria-hidden="true">♙</span>
            <div>
              <h2>Personal information</h2>
              <p>All fields are required.</p>
            </div>
          </div>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="name">Full name<span className="required-mark"> *</span></label>
              <input
                id="name"
                placeholder="e.g. Alex Morgan"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                {...register("name", {
                  setValueAs: (value: string) => value.trim(),
                  required: "Name is required.",
                  minLength: { value: 2, message: "Name must be 2–100 characters." },
                  maxLength: { value: 100, message: "Name must be 2–100 characters." },
                })}
              />
              {errors.name && <span className="field-error" id="name-error">{errors.name.message}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="age">Age<span className="required-mark"> *</span></label>
              <input
                id="age"
                type="number"
                min={0}
                max={120}
                step={1}
                placeholder="e.g. 28"
                aria-invalid={Boolean(errors.age)}
                aria-describedby={errors.age ? "age-error" : undefined}
                {...register("age", {
                  setValueAs: (value: string) => value.trim(),
                  required: "Age is required.",
                  validate: (value) => {
                    const age = Number(value);
                    return (Number.isInteger(age) && age >= 0 && age <= 120)
                      || "Enter a whole number from 0 to 120.";
                  },
                })}
              />
              {errors.age && <span className="field-error" id="age-error">{errors.age.message}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="city">City<span className="required-mark"> *</span></label>
              <input
                id="city"
                placeholder="e.g. Seattle"
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? "city-error" : undefined}
                {...register("city", {
                  setValueAs: (value: string) => value.trim(),
                  required: "City is required.",
                  validate: (value) => !/\p{Nd}/u.test(value) || "City must not contain numbers.",
                })}
              />
              {errors.city && <span className="field-error" id="city-error">{errors.city.message}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="state">State<span className="required-mark"> *</span></label>
              <input
                id="state"
                placeholder="e.g. Washington"
                aria-invalid={Boolean(errors.state)}
                aria-describedby={errors.state ? "state-error" : undefined}
                {...register("state", {
                  setValueAs: (value: string) => value.trim(),
                  required: "State is required.",
                  validate: (value) => !/\p{Nd}/u.test(value) || "State must not contain numbers.",
                })}
              />
              {errors.state && <span className="field-error" id="state-error">{errors.state.message}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="pincode">Pincode<span className="required-mark"> *</span></label>
              <input
                id="pincode"
                placeholder="e.g. 98101"
                aria-invalid={Boolean(errors.pincode)}
                aria-describedby={errors.pincode ? "pincode-error" : undefined}
                {...register("pincode", {
                  setValueAs: (value: string) => value.trim(),
                  required: "Pincode is required.",
                  minLength: { value: 4, message: "Pincode must be 4–10 characters." },
                  maxLength: { value: 10, message: "Pincode must be 4–10 characters." },
                })}
              />
              {errors.pincode && <span className="field-error" id="pincode-error">{errors.pincode.message}</span>}
            </div>
          </div>
          {apiError && <p className="form-api-error" role="alert">{apiError}</p>}
          <div className="form-actions">
            <Link className="button button-secondary" to="/users">Cancel</Link>
            <button className="button button-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? <><span className="button-spinner" aria-hidden="true" /> Saving…</> : "Save person"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

export default AddUser;
