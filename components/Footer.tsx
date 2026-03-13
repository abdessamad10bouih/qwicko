import { Gavel } from "lucide-react";
import React from "react";
import { Separator } from "./ui/separator";

function Footer() {
  return (
    <footer className="bg-card border-t border-border py-8 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="./logo.png" alt="footer_logo" className="w-20" />
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">
              À propos
            </a>
            <a href="#" className="hover:text-primary transition-colors">
              Comment ça marche
            </a>
            <a href="#" className="hover:text-primary transition-colors">
              Contact
            </a>
            <a href="#" className="hover:text-primary transition-colors">
              Confidentialité
            </a>
          </div>
        </div>
        <Separator className="my-6" />
        <p className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Qwicko. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
