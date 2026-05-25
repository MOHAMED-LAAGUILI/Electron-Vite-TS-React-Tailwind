import { motion } from "motion/react";
import { BriefcaseIcon, CalendarIcon, CakeIcon, HomeIcon, IdCardIcon, MailIcon, MapPinIcon, MoreHorizontalIcon, PhoneIcon } from "lucide-react";
import Layout from "@/components/layout/Layout";

const jobInformation = [
  { department: "Creative Associate", division: "Project Management", manager: "Alex Foster", hireDate: "May 13, 2024" },
  { department: "Marketing Team", division: "Leadership", manager: "Jack Danniel", hireDate: "Sep 05, 2024" },
  { department: "Team Lead", division: "Creator", manager: "Alina Skazka", hireDate: "Jun 08, 2023" },
  { department: "Finance & Accounting", division: "Senior Consultant", manager: "John Miller", hireDate: "Sep 13, 2022" },
  { department: "Team Lead", division: "Creator", manager: "Mark Baldwin", hireDate: "Jul 07, 2023" },
];

const activities = [
  { name: "John Miller", action: "last login on", date: "Jul 13, 2024", time: "05:36 PM", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=120&auto=format&fit=crop" },
  { name: "Merya Sahin", action: "date created on", date: "Sep 08, 2024", time: "03:12 PM", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=120&auto=format&fit=crop" },
];

const infoSections = [
  { title: "About", items: [{ icon: PhoneIcon, label: "Phone", value: "(629) 555-0123" }, { icon: MailIcon, label: "Email", value: "nicholasswatz@gmail.com" }] },
  { title: "Address", items: [{ icon: HomeIcon, label: "Address", value: "390 Market Street, Suite 200" }, { icon: MapPinIcon, label: "City state", value: "San Francisco CA" }, { icon: MapPinIcon, label: "Postcode", value: "94102" }] },
  { title: "Employee details", items: [{ icon: CakeIcon, label: "Date of birth", value: "Sep 26, 1988" }, { icon: IdCardIcon, label: "National ID", value: "GER10654" }, { icon: BriefcaseIcon, label: "Title", value: "Project Manager" }, { icon: CalendarIcon, label: "Hire date", value: "Jan 05, 2023" }] },
];

export default function Profile() {
  return (
                <Layout>

    <div className="min-h-full bg-[#f7f8fb] p-4 text-slate-950 sm:p-6 lg:p-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[340px_1fr]">
        <aside className="border-b border-slate-200 p-6 lg:border-b-0 lg:border-r lg:p-8">
          <div className="mb-8 flex items-start justify-between">
            <div className="flex items-center gap-4">
              <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=180&auto=format&fit=crop" alt="Nicholas Swatz" className="h-20 w-20 rounded-2xl object-cover" />
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Nicholas Swatz</h1>
                <p className="mt-1 text-sm font-medium text-slate-500">#ERD246534</p>
              </div>
            </div>
            <button className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
              <MoreHorizontalIcon className="size-5" />
            </button>
          </div>

          <div className="space-y-7">
            {infoSections.map((section) => (
              <section key={section.title} className="border-b border-slate-200 pb-7 last:border-b-0 last:pb-0">
                <h2 className="mb-4 text-base font-bold">{section.title}</h2>
                <div className="space-y-3">
                  {section.items.map((item) => (
                    <div key={`${section.title}-${item.label}`} className="flex items-center gap-3 text-sm">
                      <item.icon className="size-4 shrink-0 text-slate-400" />
                      <span className="text-slate-500">{item.label}:</span>
                      <span className="font-semibold text-slate-800">{item.value}</span>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </aside>

        <main className="p-6 lg:p-8">
          <section>
            <h2 className="mb-7 text-xl font-bold">Job information</h2>
            <div className="overflow-x-auto">
              <div className="min-w-190 overflow-hidden rounded-2xl border border-slate-100">
                <div className="grid grid-cols-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                  <div className="px-5 py-4">Department</div>
                  <div className="px-5 py-4">Division</div>
                  <div className="px-5 py-4">Manager</div>
                  <div className="px-5 py-4">Hire Date</div>
                </div>
                {jobInformation.map((job) => (
                  <div key={`${job.department}-${job.manager}-${job.hireDate}`} className="grid grid-cols-4 border-t border-slate-100 text-sm font-semibold text-slate-700">
                    <div className="px-5 py-4">{job.department}</div>
                    <div className="px-5 py-4">{job.division}</div>
                    <div className="px-5 py-4">{job.manager}</div>
                    <div className="px-5 py-4">{job.hireDate}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <section>
              <h2 className="mb-6 text-xl font-bold">Activity</h2>
              <div className="space-y-6">
                {activities.map((activity) => (
                  <div key={activity.name} className="flex items-center gap-4">
                    <img src={activity.image} alt={activity.name} className="h-12 w-12 rounded-full object-cover" />
                    <div>
                      <p className="text-sm text-slate-500"><span className="font-bold text-slate-900">{activity.name}</span> {activity.action} <span className="font-bold text-slate-900">{activity.date}</span></p>
                      <p className="mt-1 text-sm font-medium text-slate-400">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="mb-6 text-xl font-bold">Compensation</h2>
              <div className="space-y-7">
                <div>
                  <p className="text-lg font-bold text-slate-900">862.00 USD per month</p>
                  <p className="mt-1 text-sm font-medium text-slate-500">Effective date on May 10, 2015</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-900">1560.00 USD per quater</p>
                  <p className="mt-1 text-sm font-medium text-slate-500">Effective date on Jun 08, 2022</p>
                </div>
              </div>
            </section>
          </div>
        </main>
      </motion.div>
    </div>
      </Layout>

  );
}
