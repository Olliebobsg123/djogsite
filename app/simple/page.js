import Site from "../../components/Site";
import CONFIG from "../../site.config";

export const metadata = { title: `${CONFIG.name} Bookings` };

// The lite booking version, at /simple
export default function Simple() {
  return <Site lite />;
}
