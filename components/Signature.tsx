"use client";
import { useEffect } from "react";
import { site, author } from "@/data/config";

export default function Signature() {
  useEffect(() => {
    console.log(
      "%c%s",
      "font:600 13px ui-monospace,monospace;color:#FF6A3D",
      `${site.name}\n// ${author.url}`
    );
  }, []);
  return null;
}
//`${site.name}\n// made by: ${author.name}\n// ${author.url}`
