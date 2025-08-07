// src/pages/GPayPage.jsx
import React, { useState } from "react";
import { FaGooglePay } from "react-icons/fa";
import { FiCopy } from "react-icons/fi";

const GPayPage = () => {
  const [copied, setCopied] = useState(false);
  const [showPolicies, setShowPolicies] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", screenshot: null });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const upiId = "sejalk801@oksbi";

  const handleCopy = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "screenshot") {
      setForm({ ...form, screenshot: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.screenshot) {
      alert("Please fill all fields and upload screenshot.");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("email", form.email);
    formData.append("screenshot", form.screenshot);

    try {
      const res = await fetch("/api/confirm-payment", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Payment confirmed. Check your email!");
        setForm({ name: "", email: "", screenshot: null });
      } else {
        setMessage("Failed: " + data.error);
      }
    } catch (error) {
      setMessage("Error sending request.", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-lg p-6 md:p-10 text-center max-w-md w-full border">
        <h2 className="text-xl font-bold mb-4">Before You Pay</h2>

        <button
          className="mb-4 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
          onClick={() => setShowPolicies(true)}
        >
          View Policies
        </button>

        <div className="flex items-center justify-center gap-2 mb-4">
          <input
            type="checkbox"
            id="agree"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
          />
          <label htmlFor="agree" className="text-sm text-gray-700">
            I agree to the policies
          </label>
        </div>

        {agreed && (
          <>
            <FaGooglePay className="text-blue-600 text-4xl mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Pay via Google Pay</h3>
            <p className="text-gray-600 mb-4">Use the UPI ID below to pay</p>

            <div className="flex items-center justify-center space-x-2 bg-gray-100 rounded-md px-3 py-2 mb-4 text-sm">
              <span className="text-gray-800">{upiId}</span>
              <button
                onClick={handleCopy}
                className="text-blue-600 hover:text-blue-800"
              >
                <FiCopy />
              </button>
              {copied && <span className="text-green-600 ml-2">Copied!</span>}
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 text-left text-sm mt-6"
            >
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                value={form.name}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />
              <input
                type="email"
                name="email"
                placeholder="Your Email"
                value={form.email}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />
              <input
                type="file"
                name="screenshot"
                accept="image/*"
                onChange={handleChange}
                className="w-full"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                {loading ? "Sending..." : "Submit Screenshot"}
              </button>
              {message && (
                <p className="text-center text-sm text-blue-700">{message}</p>
              )}
            </form>
          </>
        )}

        {showPolicies && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl max-w-lg w-full p-6 overflow-y-auto max-h-[90vh] shadow-lg">
              <h3 className="text-xl font-semibold mb-4">Policies</h3>
              <ol className="list-decimal list-inside text-sm text-gray-700 space-y-2 text-left">
                {/* policy items */}
              </ol>
              <div className="text-right mt-6">
                <button
                  onClick={() => setShowPolicies(false)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GPayPage;
