import { publicAsset } from "../public-asset.js";

export function Portrait({ name, variant = "traveler" }) {
  const src = publicAsset(variant === "mage" ? "art/portrait-mage.jpg" : "art/portrait-traveler.jpg");
  return <img className="portrait-art" src={src} alt={"Original portrait for " + (name || "character")} />;
}
