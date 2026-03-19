import React, { useEffect } from "react";
import { useAdminGetSettings, useAdminUpdateSettings } from "@workspace/api-client-react";
import { getAuthOptions } from "@/lib/utils";
import { Card, Button, Input, Label, Textarea } from "@/components/ui";
import { Settings as SettingsIcon, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  companyName: z.string().min(1),
  companyEmail: z.string().email(),
  companyPhone: z.string(),
  companyAddress: z.string(),
  mpesaPaybill: z.string().optional(),
  bankName: z.string().optional(),
  bankAccount: z.string().optional(),
  bankSortCode: z.string().optional(),
});

export default function Settings() {
  const { toast } = useToast();
  const { data: settings, isLoading } = useAdminGetSettings({ request: getAuthOptions() });
  const updateMut = useAdminUpdateSettings({ 
    request: getAuthOptions(),
    mutation: {
      onSuccess: () => toast({ title: "Settings Saved", description: "Global configuration updated successfully." })
    }
  });

  const { register, handleSubmit, reset } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (settings) reset(settings);
  }, [settings, reset]);

  const onSubmit = (data: z.infer<typeof schema>) => {
    updateMut.mutate({ data: { ...data, maintenanceMode: false, allowRegistrations: true } });
  };

  if (isLoading) return <div className="p-8 text-muted-foreground animate-pulse">Loading settings...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-display font-bold flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-primary" /> System Settings
        </h1>
        <p className="text-muted-foreground">Configure global variables for the FLORENCE platform.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card className="p-6 space-y-6">
          <h2 className="text-lg font-display font-semibold border-b border-white/[0.05] pb-2">Company Information</h2>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input {...register("companyName")} />
            </div>
            <div className="space-y-2">
              <Label>Public Email</Label>
              <Input {...register("companyEmail")} type="email" />
            </div>
            <div className="space-y-2">
              <Label>Contact Phone</Label>
              <Input {...register("companyPhone")} />
            </div>
            <div className="space-y-2">
              <Label>Physical Address</Label>
              <Textarea {...register("companyAddress")} rows={2} />
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-6">
          <h2 className="text-lg font-display font-semibold border-b border-white/[0.05] pb-2">Payment Configuration</h2>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>M-Pesa Paybill / Till Number</Label>
              <Input {...register("mpesaPaybill")} />
            </div>
            <div className="space-y-2">
              <Label>Bank Name</Label>
              <Input {...register("bankName")} />
            </div>
            <div className="space-y-2">
              <Label>Bank Account Number</Label>
              <Input {...register("bankAccount")} />
            </div>
            <div className="space-y-2">
              <Label>Bank Sort Code</Label>
              <Input {...register("bankSortCode")} />
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" isLoading={updateMut.isPending} className="w-full sm:w-auto">
            <Save className="w-4 h-4 mr-2" /> Save Configuration
          </Button>
        </div>
      </form>
    </div>
  );
}
