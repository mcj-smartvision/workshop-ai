import React, { useState } from 'react';

const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJvam5ob3B6enB0ZWZseWJzemVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI0NDA0NjksImV4cCI6MjA5ODAxNjQ2OX0.CjWjgVtG10efhyzJSDR6fsNMBUQJW3pKnTVY-tU0Jkw";

export default function ReportForm() {
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !image) return alert("همه فیلدها الزامی است");

    setLoading(true);
    try {
      const base64Image = await fileToBase64(image);
      const response = await fetch("https://rojnhopzzpteflybszem.supabase.co/functions/v1/analyze-report", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${ANON_KEY}`,
          "apikey": ANON_KEY
        },
        body: JSON.stringify({ description, image: base64Image }),
      });
      const data = await response.json();
      setResult(data.analysis || "تحلیل انجام شد!");
    } catch (err) {
      setResult("خطا: " + err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: '20px' }}>
      <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="توضیحات..." />
      <input type="file" onChange={e => e.target.files && setImage(e.target.files[0])} />
      <button type="submit" disabled={loading}>{loading ? "در حال ارسال..." : "ارسال گزارش"}</button>
      <p>{result}</p>
    </form>
  );
}
