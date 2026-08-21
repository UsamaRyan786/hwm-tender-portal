import { redirect } from "next/navigation";

/** Legacy route — employee management lives under /employees */
export default function UsersRedirectPage() {
  redirect("/employees");
}
