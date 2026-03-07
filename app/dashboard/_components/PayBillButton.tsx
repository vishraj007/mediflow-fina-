"use client";

import { useEffect, useState } from "react";

export default function PayBillButton({
  amount,
  billId,
}: {
  amount: number;
  billId: string;
}) {

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const existingScript = document.getElementById("razorpay-script");

    if (!existingScript) {
      const script = document.createElement("script");
      script.id = "razorpay-script";
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handlePayment = async () => {

    try {

      setLoading(true);

      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount,
          billId,
        }),
      });

      const data = await res.json();

      if (!data?.orderId) {
        alert("Payment initialization failed");
        setLoading(false);
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: "INR",
        name: "MediFlow Hospital",
        description: "Hospital Bill Payment",
        order_id: data.orderId,

        handler: async function () {

          await fetch("/api/payment/success", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              billId,
              amount, // partial payment amount
            }),
          });

          alert("Payment Successful 🎉");

          window.location.reload();
        },

        theme: {
          color: "#38bdf8",
        },
      };

      const Razorpay = (window as any).Razorpay;

      if (!Razorpay) {
        alert("Razorpay SDK not loaded");
        setLoading(false);
        return;
      }

      const rzp = new Razorpay(options);
      rzp.open();

    } catch (error) {

      console.error(error);
      alert("Payment failed");

    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      className="mt-6 w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-black font-bold"
    >
      {loading ? "Processing..." : `Pay ₹${amount}`}
    </button>
  );
}