
"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function Analytics() {
  const { id } = useParams();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`/api/qr/${id}`, {
          method: "GET",
          credentials: "include",
        });

        // Handle responses that aren't valid JSON.
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.error ||
              data?.message ||
              `Request failed with status ${response.status}`
          );
        }

        if (!data) {
          throw new Error("The server returned an invalid response.");
        }

        setAnalytics(data);
        console.log("Analytics:", data);
      } catch (err) {
        console.error("Error fetching analytics:", err);
        setError(err.message || "Failed to fetch analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [id]);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">QR Analytics</h1>

      <p className="mt-2 text-sm">
        QR ID: <span className="font-medium">{id}</span>
      </p>

      {loading && <p className="mt-4">Loading analytics...</p>}

      {error && (
        <p className="mt-4 text-sm text-red-500">{error}</p>
      )}

      {analytics && !loading && (
        <pre className="mt-4 overflow-auto rounded-lg bg-gray-100 p-4 text-sm text-gray-800">
          {/* {JSON.stringify(analytics, null, 2)} */}
        </pre>
      )}
    </main>
  );
}
