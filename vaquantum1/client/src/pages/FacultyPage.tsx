import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../lib/api";

interface Faculty {
  _id: string;
  name: string;
  subject: string;
  qualification: string;
  experience: string;
  photo?: string;
}

type FeaturedFaculty = Faculty & {
  description: string;
};

const featuredFaculty: FeaturedFaculty[] = [
  {
    _id: "featured-a",
    name: "Dr. Ananya Sharma",
    subject: "Quantum Mechanics",
    qualification: "Ph.D., IIT Delhi",
    experience: "12+ Years",
    photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80",
    description: "Leads advanced quantum theory and mentors research-focused student batches."
  },
  {
    _id: "featured-b",
    name: "Prof. Rohan Verma",
    subject: "Data Science",
    qualification: "M.Tech, NIT Trichy",
    experience: "10+ Years",
    photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=1200&q=80",
    description: "Specializes in applied machine learning with industry-focused project guidance."
  }
];

function resolvePhoto(photo?: string) {
  if (!photo) return "https://via.placeholder.com/100";
  const normalized = photo.trim().toLowerCase();
  return normalized.startsWith("http") ? photo : "https://via.placeholder.com/100";
}

export default function FacultyPage() {
  const [faculty, setFaculty] = useState<Faculty[]>([]);

  useEffect(() => {
    api.get("/faculty").then(({ data }) => setFaculty(data));
  }, []);

  

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      
      {/* Page Title */}
      <h1 className="text-4xl font-bold text-center text-blue-700 mb-12">
        Meet Our Expert Faculty
      </h1>

      {/* 🔥 Featured Faculty Section */}
      <div className="grid gap-10 md:grid-cols-2 mb-16">
        {featuredFaculty.map((f, idx) => (
          <motion.div
            key={f._id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.2 }}
            className="rounded-3xl bg-white shadow-xl p-8 border border-gray-200 hover:shadow-2xl transition"
          >
            <div className="mb-6 h-64 w-full overflow-hidden rounded-2xl bg-slate-100">
              <img
                src={f.photo}
                alt={f.name}
                className="h-full w-full object-contain"
              />
            </div>

            <h2 className="text-2xl font-bold">{f.name}</h2>
            <p className="text-blue-600 font-semibold">{f.subject}</p>

            <div className="mt-3 flex gap-3 flex-wrap">
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                {f.qualification}
              </span>
              <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm">
                {f.experience}
              </span>
            </div>

            <p className="mt-4 text-gray-600 text-sm">
              {f.description}
            </p>

            <button className="mt-6 bg-blue-700 text-white px-6 py-2 rounded-full hover:scale-105 transition">
              View Profile
            </button>
          </motion.div>
        ))}
      </div>

      {/* 📘 Other Faculty from Backend */}
      <h2 className="text-2xl font-semibold mb-6">
        Our Dedicated Team
      </h2>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {faculty.map((f, idx) => (
          <motion.div
            key={f._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md hover:shadow-xl transition"
          >
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-full bg-slate-100">
                <img
                  src={resolvePhoto(f.photo)}
                  alt={f.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-lg font-semibold">{f.name}</p>
                <p className="text-sm text-blue-600">{f.subject}</p>
                <p className="text-xs text-gray-500">{f.experience}</p>
              </div>
            </div>

            <p className="mt-3 text-sm text-gray-600">
              {f.qualification}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
