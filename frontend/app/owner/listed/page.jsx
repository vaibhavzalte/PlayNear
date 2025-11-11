"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { toast } from "sonner";
import { jwtDecode } from "jwt-decode";

export default function MyListedVenuesPage() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);

  // ✅ Fetch venues owned by logged-in user
  const fetchUserVenues = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("http://localhost:8080/api/venue/user", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem("token");
          router.replace("/login");
          return;
        }
        throw new Error("Failed to fetch venues");
      }

      const data = await res.json();
      console.log("data",data);
      
      setVenues(data);
    } catch (err) {
      console.error("Error fetching venues:", err);
      toast.error("Failed to load your venues. Please login again.");
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      const decoded = jwtDecode(token);
      setUserRole(decoded.role);
      fetchUserVenues();
    } catch (error) {
      console.error("Failed to decode token:", error);
      router.replace("/login");
    }
  }, [router]);

  // ✅ Loading state
  if (loading)
    return (
      <div className="grid sm:grid-cols-2 gap-4 p-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
    );

  // ✅ Error state
  if (error)
    return (
      <div className="p-6 text-center text-red-600 font-semibold">{error}</div>
    );

  // ✅ Main render
  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight">My Listed Venues</h1>
        {userRole === "OWNER" && (
          <Link href="/owner/new" className="sm:ml-auto">
            <Button>+ Add New Venue</Button>
          </Link>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {venues.map((v) => (
          <Card key={v.id} className="hover:shadow-md transition">
            <CardHeader>
              <CardTitle>{v.name}</CardTitle>
              <CardDescription>
                {v.sport} · ₹{v.pricePerHour}/hr
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500 mb-2">{v.address}</p>
              <Button variant="outline" asChild>
                <Link href={`/venue/${v.id}`}>View Details</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {venues.length === 0 && (
        <p className="text-center text-gray-500 mt-10">You haven’t listed any venues yet.</p>
      )}
    </div>
  );
}