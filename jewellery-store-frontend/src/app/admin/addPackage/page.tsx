
import { PackageCategoryManager } from '@/components/ui/admin/packaging/PackageCategoryManager';
import React from 'react';

export const instant = false;
const AddPackagePage = () => {
  return (
    <div className="min-h-screen bg-gray-50/40 py-6">
      <PackageCategoryManager />
    </div>
  );
};

export default AddPackagePage;