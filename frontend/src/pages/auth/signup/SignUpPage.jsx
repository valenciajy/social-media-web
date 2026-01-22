import { Link } from "react-router-dom";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";

const SignUpPage = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });

  const {mutate, isError, isPending, error} = useMutation({
    mutationFn: async(formData) => {
      const {email, username, fullName, password} = formData
      try {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            username,
            fullName,
            password
          })
        })
      
        const data = await res.json()

        if (data.error) {
          throw new Error(data.error)
        }
        
      } catch (error) {
        console.log(error)
        toast.error(error.message)
        
      }
    },
    onSuccess: () => {
      toast.success('Account created successfully')
        // ✅ RESET FORM
      setFormData({
        fullName: "",
        username: "",
        email: "",
        password: "",
      });
    },
    onError: (error) => {
      toast.error(error.message)
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutate(formData)
  };

  // isError = false;

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title text-2xl font-bold justify-center">
            Create Account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            {/* Full Name */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Full Name</span>
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                className="input input-bordered w-full"
                required
              />
            </div>

            {/* Username */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Username</span>
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="johndoe"
                className="input input-bordered w-full"
                required
              />
            </div>

            {/* Email */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Email</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@email.com"
                className="input input-bordered w-full"
                required
              />
            </div>

            {/* Password */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Password</span>
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="input input-bordered w-full"
                required
              />
            </div>

            {/* Error message (optional) */}
            {isError && (
              <div className="alert alert-error">
                <span>Something went wrong</span>
              </div>
            )}

            {/* Submit */}
            <button type="submit" className="btn btn-primary w-full mt-2">
              {isPending ? "Loading..." : "Sign Up"}
            </button>
            {isError && <p>{error.message}</p>}
          </form>

          {/* Footer */}
          <p className="text-center text-sm mt-4">
            Already have an account?{" "}
            <Link to="/login" className="link link-primary">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
