import React from "react";
import { Typography, TypographyProps } from "@mui/material";

export interface CopyrightProps extends TypographyProps {
  /** Optional router Link component (defaults to a plain anchor `<a>`). */
  LinkComponent?: React.ElementType;
}

export function Copyright({ LinkComponent = "a", ...props }: CopyrightProps) {
  const linkProps =
    LinkComponent === "a"
      ? { href: "https://www.serafort.com/", target: "_blank", rel: "noopener noreferrer" }
      : { to: "https://www.serafort.com/" };
  return (
    <Typography
      variant="body2"
      color="text.secondary"
      align="center"
      {...props}
    >
      {"Copyright © "}
      <LinkComponent color="inherit" {...linkProps}>
        {" "}
        Serafort
      </LinkComponent>{" "}
      {new Date().getFullYear()}
      {"."}
    </Typography>
  );
}

export default Copyright;
