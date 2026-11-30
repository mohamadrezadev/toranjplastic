'use client';

import { useEffect, useId, useState, type ChangeEvent } from 'react';
import { Text } from '@astryxdesign/core/Text';
import { AdminFieldset } from '@/components/admin/AdminContent';
import { AdminSubmitButton } from '@/components/admin/AdminSubmitButton';
import { Input } from '@/components/ui';
import styles from './MediaLibrary.module.css';

export function MediaLibraryUploadForm({ action }: { action: (formData: FormData) => Promise<void> }) {
  const fileInputId = useId();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!file) {
      setPreviewUrl(null);
      setFileName('');
      return;
    }
    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  };

  return (
    <form action={action} aria-label="بارگذاری تصویر">
      <AdminFieldset legend={<>بارگذاری تصویر</>}>
        <div className={styles.filePickerRow}>
          <input
            id={fileInputId}
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className={styles.fileInputHidden}
            required
          />
          <label htmlFor={fileInputId} className={styles.fileButton}>
            انتخاب فایل (JPEG، PNG یا WebP)
          </label>
          <span className={styles.fileName}>
            {fileName || 'هنوز فایلی انتخاب نشده است'}
          </span>
        </div>
        {previewUrl ? (
          <div className={styles.uploadPreview}>
            <img src={previewUrl} alt={fileName || 'پیش‌نمایش فایل انتخاب‌شده'} className={styles.uploadPreviewImg} />
            <Text as="span" type="supporting" color="secondary">{fileName}</Text>
          </div>
        ) : null}
        <Input label="متن جایگزین پیش‌فرض" name="defaultAlt" required maxLength={300} />
        <div><AdminSubmitButton pendingText="در حال بارگذاری و پردازش…">بارگذاری</AdminSubmitButton></div>
      </AdminFieldset>
    </form>
  );
}
