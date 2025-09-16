"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { slugify, RESERVED_SLUGS } from "@/lib/utils";

export default function CreateProfile() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    role: "",
    phone: "",
    email: "",
    whatsapp: "",
    facebook: "",
    instagram: "",
    twitter: "",
    avatar: "" // This will now store Base64
  });
  const [error, setError] = useState(null);

  // Convert uploaded file to Base64
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm({ ...form, avatar: reader.result });
    };
    reader.readAsDataURL(file);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      let baseSlug = slugify(form.name || form.email || "profile");
      if (RESERVED_SLUGS.has(baseSlug)) baseSlug += "-user";

      let slug = baseSlug;
      let docRef = doc(db, "profiles", slug);
      let snapshot = await getDoc(docRef);

      while (snapshot.exists()) {
        const rand = Math.random().toString(36).slice(2, 6);
        slug = `${baseSlug}-${rand}`;
        docRef = doc(db, "profiles", slug);
        snapshot = await getDoc(docRef);
      }

      const payload = { slug, ...form, createdAt: serverTimestamp(), public: true };
      await setDoc(docRef, payload);

      router.push(`/${slug}`);
    } catch (err) {
      console.error(err);
      setError("Failed to create profile. Check console for details.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-indigo-50 py-10 px-4 flex justify-center">
      <div className="w-full max-w-md bg-white shadow-2xl rounded-3xl p-8 space-y-6">
        <h1 className="text-3xl font-bold text-indigo-600 text-center">Create Your Profile</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center">
            <label className="cursor-pointer">
              <div className="w-28 h-28 rounded-full border-4 border-indigo-200 flex items-center justify-center overflow-hidden shadow-lg">
                {form.avatar ? (
                  <img src={form.avatar} alt="avatar preview" className="w-full h-full object-cover"/>
                ) : (
                  <span className="text-indigo-300 text-xl font-semibold">+</span>
                )}
              </div>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
            <p className="text-gray-500 text-sm mt-2">Upload your avatar</p>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="John Doe"
              className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-400 focus:outline-none shadow-sm transition"
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role / Title
            </label>
            <input
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              placeholder="Software Engineer"
              className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-400 focus:outline-none shadow-sm transition"
            />
          </div>

          {/* Contact & Socials */}
          {["phone", "email", "whatsapp", "facebook", "instagram", "twitter"].map(key => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{key.charAt(0).toUpperCase() + key.slice(1)}</label>
              <input
                type={key === "email" ? "email" : "text"}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-400 focus:outline-none shadow-sm transition"
                placeholder={key.includes("url") ? `https://${key}.com/username` : ""}
              />
            </div>
          ))}

          {error && <p className="text-red-500 text-center">{error}</p>}

          <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-2xl shadow-lg transition disabled:opacity-50">
            {loading ? "Creating..." : "Create Profile & Generate Link"}
          </button>
        </form>
      </div>
    </div>
  );
}
