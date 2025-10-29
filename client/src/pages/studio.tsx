import Navigation from "@/components/Navigation";
import StudioWidget from "@/components/studio-widget";

export default function Studio() {
  return (
    <div>
      <Navigation />
      <StudioWidget embedded={false} />
    </div>
  );
}
