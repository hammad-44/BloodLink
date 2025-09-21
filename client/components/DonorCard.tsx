import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserProfile } from "@/context/AuthContext";
import { MessageCircle, MapPin, Phone, Clock, Heart } from "lucide-react";

export default function DonorCard({ donor, onChat, onViewMap }: { donor: UserProfile; onChat: () => void; onViewMap: () => void }) {
  const available = computeAvailability(donor);
  
  return (
    <Card className="group hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] border-0 bg-gradient-to-br from-white to-rose-50/30 overflow-hidden">
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-rose-500 to-red-500 p-4 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10"></div>
        <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/10 rounded-full translate-y-8 -translate-x-8"></div>
        
        <CardHeader className="p-0 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <span className="text-white font-bold text-lg">
                  {(donor.name || "U").charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-white">
                  {donor.name || "Unnamed Donor"}
                </CardTitle>
                <div className="flex items-center space-x-1 text-rose-100 text-sm">
                  <Heart className="h-3 w-3" />
                  <span>Life Saver</span>
                </div>
              </div>
            </div>
            <Badge 
              variant={available ? "default" : "destructive"}
              className={`${
                available 
                  ? "bg-green-500 hover:bg-green-600 animate-pulse" 
                  : "bg-red-500 hover:bg-red-600"
              } text-white border-0`}
            >
              {available ? "✅ Available" : "⏰ Unavailable"}
            </Badge>
          </div>
        </CardHeader>
      </div>

      <CardContent className="p-6 space-y-6">
        {/* Blood Type Highlight */}
        <div className="flex items-center justify-center">
          <div className="bg-gradient-to-r from-red-500 to-rose-500 text-white px-6 py-3 rounded-full font-bold text-xl shadow-lg">
            {donor.bloodGroup || "?"}
          </div>
        </div>

        {/* Donor Details */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-blue-500" />
              <span className="text-gray-600">City:</span>
            </div>
            <div className="font-semibold text-gray-800">
              {donor.city || "Not specified"}
            </div>
            
            {donor.phone && (
              <>
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-green-500" />
                  <span className="text-gray-600">Phone:</span>
                </div>
                <div className="font-semibold text-gray-800 text-xs">
                  {donor.phone}
                </div>
              </>
            )}
            
            {donor.lastDonatedAt && (
              <>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-orange-500" />
                  <span className="text-gray-600">Last Donated:</span>
                </div>
                <div className="text-xs text-gray-600">
                  {new Date(donor.lastDonatedAt).toLocaleDateString()}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Availability Status */}
        {!available && donor.lastDonatedAt && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
            <div className="text-sm text-orange-800">
              <div className="font-semibold">Currently Unavailable</div>
              <div className="text-xs mt-1">
                Next donation available after 90-day recovery period
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button 
            onClick={onChat}
            className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-semibold py-2.5 rounded-lg transition-all duration-200 transform hover:scale-105"
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Chat Now
          </Button>
          <Button 
            variant="outline" 
            onClick={onViewMap}
            className="flex-1 border-2 border-gray-200 hover:border-rose-300 hover:bg-rose-50 font-semibold py-2.5 rounded-lg transition-all duration-200 transform hover:scale-105"
          >
            <MapPin className="h-4 w-4 mr-2" />
            View Map
          </Button>
        </div>

        {/* Trust Indicators */}
        <div className="flex items-center justify-center space-x-4 pt-2 text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>Verified</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span>Trusted</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
            <span>Responsive</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function computeAvailability(d: UserProfile) {
  if (d.available === false) return false;
  if (d.lastDonatedAt) {
    const last = new Date(d.lastDonatedAt);
    const next = new Date(last.getTime() + 90 * 24 * 60 * 60 * 1000);
    if (Date.now() < next.getTime()) return false;
  }
  return true;
}