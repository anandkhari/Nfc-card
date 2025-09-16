"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { FaFacebook, FaInstagram, FaTwitter, FaWhatsapp, FaPhone, FaEnvelope } from "react-icons/fa";

export default function PublicProfile() {
  const { slug } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        const ref = doc(db, "profiles", slug);
        const snap = await getDoc(ref);
        setProfile(snap.exists() ? snap.data() : null);
      } catch (err) {
        console.error(err);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [slug]);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!profile) return <div className="p-8 text-center text-red-500">Profile not found</div>;

  const {
    name, role, phone, email, whatsapp,
    facebook, instagram, twitter, avatar
  } = profile; // note: avatar instead of avatarUrl

  const waNumber = (whatsapp || phone || "").replace(/[^\d+]/g, "");
  const waUrl = waNumber ? `https://wa.me/${waNumber}` : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-indigo-50 py-10 px-4 flex justify-center">
      <div className="w-full max-w-3xl bg-white/90 backdrop-blur-md shadow-2xl rounded-3xl p-6 sm:p-10 space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center gap-6 border-b pb-6">
          <div className="relative">
            <img
              src={avatar || "/default-avatar.png"}
              alt={name}
              className="w-32 h-32 sm:w-36 sm:h-36 rounded-full object-cover shadow-lg border-4 border-indigo-200"
            />
            <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-green-400 border-2 border-white rounded-full animate-pulse"></div>
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-bold text-indigo-600">{name}</h1>
            {role && <p className="text-gray-500 mt-1 sm:mt-2">{role}</p>}
          </div>
        </div>

        {/* Contact Section */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {email && (
            <a href={`mailto:${email}`} className="flex items-center gap-3 p-4 bg-white/70 backdrop-blur-sm border border-gray-200 rounded-xl shadow hover:shadow-lg transition">
              <FaEnvelope className="text-blue-500"/> Email
            </a>
          )}
          {phone && (
            <a href={`tel:${phone}`} className="flex items-center gap-3 p-4 bg-white/70 backdrop-blur-sm border border-gray-200 rounded-xl shadow hover:shadow-lg transition">
              <FaPhone className="text-green-500"/> Call
            </a>
          )}
          {waUrl && (
            <a href={waUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-4 bg-white/70 backdrop-blur-sm border border-gray-200 rounded-xl shadow hover:shadow-lg transition">
              <FaWhatsapp className="text-green-600"/> WhatsApp
            </a>
          )}
        </div>

        {/* Social Section */}
        {(facebook || instagram || twitter) && (
          <div className="flex flex-wrap gap-4 mt-4">
            {facebook && <a href={facebook} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl shadow hover:bg-blue-100 transition"><FaFacebook/> Facebook</a>}
            {instagram && <a href={instagram} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-pink-50 text-pink-600 rounded-xl shadow hover:bg-pink-100 transition"><FaInstagram/> Instagram</a>}
            {twitter && <a href={twitter} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-sky-50 text-sky-600 rounded-xl shadow hover:bg-sky-100 transition"><FaTwitter/> Twitter/X</a>}
          </div>
        )}

        {/* Shareable Link */}
        <div className="mt-6 text-center">
          <p className="text-gray-500 mb-2">Shareable URL:</p>
          <a
            href={`/${slug}`}
            className="text-indigo-600 hover:underline break-words font-medium"
          >
            {typeof window !== "undefined" ? window.location.origin : ""}/{slug}
          </a>
        </div>

        {/* vCard Button */}
        <div className="mt-6 text-center">
          <button
            onClick={() => {
              const vcard = [
                "BEGIN:VCARD",
                "VERSION:3.0",
                `FN:${name}`,
                role ? `TITLE:${role}` : "",
                phone ? `TEL;TYPE=WORK,VOICE:${phone}` : "",
                email ? `EMAIL:${email}` : "",
                `URL:${typeof window !== "undefined" ? window.location.origin : ""}/${slug}`,
                "END:VCARD"
              ].join("\n");

              const blob = new Blob([vcard], { type: "text/vcard" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `${name || "contact"}.vcf`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-2xl shadow-lg hover:bg-indigo-700 transition"
          >
            Add to Contacts
          </button>
        </div>
      </div>
    </div>
  );
}
