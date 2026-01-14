import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { RegisterModal } from "@/components/RegisterModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, MapPin, FileText, Award } from "lucide-react";

export default function Index() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    property_address: "",
    property_type: "",
    service_type: "",
    notes: "",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.full_name ||
      !formData.email ||
      !formData.phone ||
      !formData.property_address ||
      !formData.property_type ||
      !formData.service_type
    ) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setShowRegisterModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="bg-slate-900/50 backdrop-blur border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-8 h-8 text-green-500" />
            <span className="text-xl font-bold text-white">EnergyLabel</span>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate("/login")}
            className="border-slate-600 hover:bg-slate-800"
          >
            Login
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-5xl font-bold text-white leading-tight">
              Official Energy Label Certification
            </h1>
            <p className="text-xl text-slate-300">
              Get your property certified with an official energy label. Fast, professional, and compliant with all regulations.
            </p>
            <div className="flex gap-3 pt-4">
              <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
              <span className="text-slate-200">Professional inspectors</span>
            </div>
            <div className="flex gap-3">
              <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
              <span className="text-slate-200">10-year certification validity</span>
            </div>
            <div className="flex gap-3">
              <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
              <span className="text-slate-200">Real-time progress tracking</span>
            </div>
          </div>

          {/* Request Form */}
          <Card className="bg-slate-800 border-slate-700 shadow-xl">
            <CardHeader>
              <CardTitle className="text-white">Request Energy Label</CardTitle>
              <CardDescription className="text-slate-400">
                Submit your property details to get started
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="full_name" className="text-slate-200">
                    Full Name *
                  </Label>
                  <Input
                    id="full_name"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                    placeholder="Your name"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="email" className="text-slate-200">
                    Email *
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                    placeholder="your@email.com"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="phone" className="text-slate-200">
                    Phone *
                  </Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                    placeholder="+31 6 12345678"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="property_address" className="text-slate-200">
                    Property Address *
                  </Label>
                  <Input
                    id="property_address"
                    name="property_address"
                    value={formData.property_address}
                    onChange={handleInputChange}
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                    placeholder="Street and number"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="property_type" className="text-slate-200">
                    Property Type *
                  </Label>
                  <Select
                    value={formData.property_type}
                    onValueChange={(value) =>
                      handleSelectChange("property_type", value)
                    }
                  >
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                      <SelectValue placeholder="Select property type" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="detached_house">Detached House</SelectItem>
                      <SelectItem value="semi_detached">Semi-Detached</SelectItem>
                      <SelectItem value="apartment">Apartment</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="service_type" className="text-slate-200">
                    Service Type *
                  </Label>
                  <Select
                    value={formData.service_type}
                    onValueChange={(value) =>
                      handleSelectChange("service_type", value)
                    }
                  >
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                      <SelectValue placeholder="Select service type" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="inspection">Full Inspection</SelectItem>
                      <SelectItem value="renewal">Label Renewal</SelectItem>
                      <SelectItem value="consultation">Consultation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="notes" className="text-slate-200">
                    Additional Notes
                  </Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 resize-none"
                    placeholder="Any special details about your property..."
                    rows={3}
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit Request"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-white mb-12 text-center">
            How It Works
          </h2>
          <div className="grid md:grid-cols-4 gap-8">
            <Card className="bg-slate-700 border-slate-600">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="font-semibold text-white mb-2">1. Submit Request</h3>
                <p className="text-slate-300 text-sm">
                  Fill out your property details
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-700 border-slate-600">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
                  <MapPin className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="font-semibold text-white mb-2">2. Schedule Inspection</h3>
                <p className="text-slate-300 text-sm">
                  Book a convenient time slot
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-700 border-slate-600">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
                  <Award className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="font-semibold text-white mb-2">3. Get Certified</h3>
                <p className="text-slate-300 text-sm">
                  Receive your official energy label
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-700 border-slate-600">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="font-semibold text-white mb-2">4. Track Progress</h3>
                <p className="text-slate-300 text-sm">
                  Follow your dossier in real-time
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <RegisterModal
        open={showRegisterModal}
        onOpenChange={setShowRegisterModal}
        initialEmail={formData.email}
        initialName={formData.full_name}
        initialPhone={formData.phone}
      />
    </div>
  );
}
