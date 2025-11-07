import Image from "next/image";
import FileUpload from "./components/FileUpload";
import Chat from './components/Chat';

export default function Home() {
  return (
    <div className="min-h-screen w-screen flex">
      <div className="w-[40vw] min-h-screen p-4 flex justify-center items-center">
        <FileUpload />
      </div>
      <div className="w-[60vw] min-h-screen border-l-2 border-black">
        <Chat />
      </div>
    </div>
  );
}
