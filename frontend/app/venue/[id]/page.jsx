"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "../../../lib/api";
import { jwtDecode } from "jwt-decode";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function VenueDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [venue, setVenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [booking, setBooking] = useState({
    bookingDate: "",
    startTime: "",
    hour: 1,
    sport: "",
  });
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    const fetchVenue = async () => {
      try {
        const { data } = await api.get(`/api/venue/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setVenue(data);
        setLoading(false);
        if (!token) {
          router.replace("/login");
          return;
        }
        const decoded = jwtDecode(token);
        setUserRole(decoded.role);
      } catch (err) {
        setError("Failed to load venue details");
        setLoading(false);
      }
    };

    fetchVenue();
  }, [id, router]);

  const handleChange = (e) => {
    setBooking({ ...booking, [e.target.name]: e.target.value });
  };

  const handleBook = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const payload = {
        ...booking,
        sport: venue.sport,
        venue: { id: venue.id },
      };

      await api.post("/api/bookings", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Booking successful!");
      setOpen(false);
    } catch (err) {
      toast.error("Failed to create booking. Try again.");
    }
  };

  if (loading)
    return (
      <div className="p-6">
        <Skeleton className="h-64 w-full rounded-xl mb-6" />
        <div className="space-y-4">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );

  if (error)
    return (
      <div className="p-6 text-center text-red-600 font-semibold">{error}</div>
    );

  if (!venue) return null;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="flex items-center mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>

      <Card className="overflow-hidden shadow-md border">
        {venue.photos && venue.photos.length > 0 ? (
          <img
            src={venue.photos[0]}
            alt={venue.name}
            className="w-full h-64 object-cover"
          />
        ) : (
          <div className="w-full h-64 bg-gray-100 flex items-center justify-center text-gray-400">
            No Image Available
          </div>
        )}

        <CardHeader>
          <CardTitle className="text-2xl font-bold">{venue.name}</CardTitle>
          <CardDescription>{venue.address}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              <strong>Sport:</strong> {venue.sport}
            </p>
            <Badge variant="secondary">₹{venue.pricePerHour}/hour</Badge>
          </div>

          {venue.amenities && (
            <div>
              <h3 className="font-semibold mb-2">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {venue.amenities.split(",").map((a, i) => (
                  <Badge key={i} variant="outline">
                    {a.trim()}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {venue.latitude && venue.longitude && (
            <div className="mt-4">
              <h3 className="font-semibold mb-2">Location</h3>
              <iframe
                width="100%"
                height="250"
                className="rounded-lg"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                src={`https://www.google.com/maps?q=${venue.latitude},${venue.longitude}&hl=es;z=14&output=embed`}
              ></iframe>
            </div>
          )}
          {(userRole === "PLAYER" || userRole === "ADMIN") && (
            <Button className="w-full mt-4 text-lg" onClick={() => setOpen(true)}>
              Book Now
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Booking Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-center">
              Book Your Slot
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label className="mb-2">Date</Label>
              <Input
                type="date"
                name="bookingDate"
                value={booking.bookingDate}
                onChange={handleChange}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>
            <div>
              <Label className="mb-2">Start Time</Label>
              <Input
                type="time"
                name="startTime"
                value={booking.startTime}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label className="mb-2">Duration (hours)</Label>
              <Input
                type="number"
                name="hour"
                min="1"
                max="8"
                value={booking.hour}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label className="mb-2">Court Name</Label>
              <Input
                type="text"
                name="sport"
                placeholder="e.g. Cricket"
                value={booking.sport}
                onChange={handleChange}
              />
            </div>
          </div>

          <DialogFooter>
            <Button className="w-full mt-4" onClick={handleBook}>
              Confirm Booking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
