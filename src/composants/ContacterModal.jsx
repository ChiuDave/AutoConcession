/* eslint-disable react/prop-types */
import ContacterForm from "./Contact/ContacterForm";

const CLOSE_DELAY_MS = 1000; // leaves time to read the success message

// The form is mounted only while open, so it starts empty each time
const ContacterModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[rgba(240,240,240,0.50)] flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md relative">
        <button
          type="button"
          aria-label="Fermer"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 text-xl"
        >
          ❌
        </button>

        <h2 className="text-2xl font-semibold text-center mb-4">Nous Contacter</h2>

        <ContacterForm onSuccess={() => setTimeout(onClose, CLOSE_DELAY_MS)} />
      </div>
    </div>
  );
};

export default ContacterModal;
