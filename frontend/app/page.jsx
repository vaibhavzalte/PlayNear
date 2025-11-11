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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { toast } from "sonner";
import { jwtDecode } from "jwt-decode";


// ✅ Helper: Calculate distance in km between two coordinates
function getDistance(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Earth's radius (km)
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // distance in km
}

export default function HomePage() {
  const [venues, setVenues] = useState([]);
  const [filteredVenues, setFilteredVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [radius, setRadius] = useState("all");
  const [coords, setCoords] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);


  const fetchNearbyVenues = async (lat, lng, radiusValue) => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      setLoading(true);
      let url = "http://localhost:8080/api/venue/list";
      if (lat && lng && radiusValue !== "all") {
        url += `?lat=${lat}&lng=${lng}&radius=${radiusValue}`;
      }

      const res = await fetch(url, {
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
        router.replace("/login");
      }

      const data = await res.json();

      // ✅ Add calculated distance to each venue
      const venuesWithDistance = lat && lng
        ? data.map((v) => ({
          ...v,
          distance: getDistance(lat, lng, v.latitude, v.longitude),
        }))
        : data;

      // Sort by distance (optional)
      venuesWithDistance.sort((a, b) => (a.distance || 0) - (b.distance || 0));

      setVenues(venuesWithDistance);
      setFilteredVenues(venuesWithDistance);
    } catch (err) {
      console.log("err", err)
      toast.error("Failed to fetch venues. Please login again.");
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
    } catch (error) {
      console.error("Failed to decode token:", error);
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ latitude, longitude });
        fetchNearbyVenues(latitude, longitude, "all");
      },
      () => {
        setError("Location permission denied. Showing all venues.");
        fetchNearbyVenues(null, null, "all");
      }
    );
  }, [router]);

  const handleRadiusChange = (value) => {
    setRadius(value);
    if (coords) {
      fetchNearbyVenues(coords.latitude, coords.longitude, value);
    } else {
      fetchNearbyVenues(null, null, "all");
    }
  };

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    if (!query.trim()) {
      setFilteredVenues(venues);
      return;
    }
    const results = venues.filter(
      (v) =>
        v.name.toLowerCase().includes(query) ||
        v.address.toLowerCase().includes(query) ||
        v.sport.toLowerCase().includes(query)
    );
    setFilteredVenues(results);
  };

  if (loading)
    return (
      <div className="grid sm:grid-cols-2 gap-4 p-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
    );

  if (error)
    return (
      <div className="p-6 text-center text-red-600 font-semibold">{error}</div>
    );

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Book Venues</h1>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Select onValueChange={handleRadiusChange} value={radius}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select radius" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Venues</SelectItem>
              <SelectItem value="5">Within 5 km</SelectItem>
              <SelectItem value="10">Within 10 km</SelectItem>
              <SelectItem value="20">Within 20 km</SelectItem>
            </SelectContent>
          </Select>

          <Input
            type="text"
            placeholder="Search by name, address, or sport..."
            value={searchQuery}
            onChange={handleSearch}
            className="w-full sm:w-64"
          />
        </div>
        {(userRole === "OWNER" || userRole === "ADMIN") && (
          <div className="flex gap-2">
            <Link href="/owner/new" className="sm:ml-auto">
              <Button>List Your Venues</Button>
            </Link>
            <Link href="/owner/listed" className="sm:ml-auto">
              <Button className="bg-sky-600 hover:bg-blue-700">My Listed Venues</Button>
            </Link>
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {filteredVenues.map((v) => (
          <Card key={v.id} className="hover:shadow-md transition">
            <CardHeader>
              <CardTitle>{v.name}</CardTitle>
              <CardDescription>
                {v.sport} · ₹{v.pricePerHour}/hr
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500 mb-2">{v.address}</p>
              {v.distance && (
                <p className="text-xs text-muted-foreground mb-3">
                  📍(~{v.distance.toFixed(1)} KM )
                </p>
              )}
              <Button variant="outline" asChild>
                <Link href={`/venue/${v.id}`}>View Details</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredVenues.length === 0 && (
        <p className="text-center text-gray-500 mt-10">No venues found.</p>
      )}
    </div>
  );
}
