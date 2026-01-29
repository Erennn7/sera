import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Card, Button, Input } from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';

export function SettingsPage() {
  const { user, updateSettings } = useAuth();
  const [formData, setFormData] = useState({
    parlourName: user?.settings?.parlourName || '',
    phone: user?.settings?.phone || '',
    address: user?.settings?.address || '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateSettings(formData);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert(error instanceof Error ? error.message : 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <PageHeader title="Parlour Settings" showBack />

      <Card>
        <div className="space-y-4">
          <Input
            label="Parlour Name"
            value={formData.parlourName}
            onChange={(e) => setFormData({ ...formData, parlourName: e.target.value })}
            placeholder="My Beauty Parlour"
          />

          <Input
            label="Contact Number"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="Enter phone number"
          />

          <Input
            label="Address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            placeholder="Enter address"
          />

          <Button
            variant="primary"
            className="w-full"
            icon={saved ? undefined : <Save className="w-5 h-5" />}
            isLoading={isSaving}
            onClick={handleSave}
          >
            {saved ? '✓ Saved!' : 'Save Changes'}
          </Button>
        </div>
      </Card>

      {/* Account Info */}
      <Card className="mt-4">
        <h3 className="font-display font-semibold text-rose-900 mb-3">Account</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-rose-500">Name</span>
            <span className="font-medium">{user?.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-rose-500">Role</span>
            <span className="font-medium capitalize">{user?.role}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
