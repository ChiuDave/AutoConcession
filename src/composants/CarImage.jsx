/* eslint-disable react/prop-types */
import placeholder from "../assets/car-placeholder.svg";
import { getSafeExternalImageUrl } from "../utils/safeExternalUrl";

// Shows the placeholder when the image link is missing, unsafe or broken
const CarImage = ({ src, alt, className }) => (
  <img
    src={getSafeExternalImageUrl(src, placeholder)}
    alt={alt}
    className={className}
    onError={(e) => {
      if (e.currentTarget.getAttribute("src") !== placeholder) e.currentTarget.src = placeholder;
    }}
  />
);

export default CarImage;
