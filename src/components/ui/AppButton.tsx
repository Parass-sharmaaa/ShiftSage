import { ButtonProps } from "@/components/ui/button";

export interface AppButtonProps extends ButtonProps {
  /**
   * If true, renders as the primary (black) button (like 'Current Week').
   * If false, renders as the secondary (white/gray) button (like 'Next Week').
   * Defaults to primary.
   */
  primary?: boolean;
}


