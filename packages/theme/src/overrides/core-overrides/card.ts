import type { Theme } from "@mui/material/styles";
import type { Skin } from "@serafort/shared-types";

const card = (skin: Skin): Theme["components"] => {
  return {
    MuiCard: {
      defaultProps: {
        ...(skin === "bordered" && {
          variant: "outlined",
        }),
      },
      styleOverrides: {
        // Every `--mui-*` name below used to sit at the end of a fallback
        // chain, but this app builds its theme with a plain createTheme, so
        // MUI's CSS-variable mode is off and none of them are ever defined -
        // and an invalid var() resolves to the property's initial value, not
        // to the theme. That is why cards rendered transparent and unshadowed.
        // Each chain now ends at a real value read from the theme, which
        // composeMuiTheme rebuilds per mode.
        root: ({ ownerState, theme }) => ({
          // Per-component override first, then whatever radius the active
          // effect asks for, then the plain token. `--bento-radius` used to
          // head this chain, from when bento was the only effect with a radius
          // of its own - which left a neumorphic or brutalist card ignoring the
          // radius its own effect had just set.
          borderRadius:
            "var(--comp-card-border-radius, var(--effect-radius, var(--radius-lg, 12px)))",
          // --effect-bg goes first. It is the active effect, chosen by the
          // user; --surface-paper is a static design token, so with it ahead
          // in the chain any build that defines it would pin every card to an
          // opaque surface and no effect could ever be seen on a card again.
          backgroundColor: `var(--effect-bg, var(--surface-paper, ${theme.palette.background.paper}))`,
          borderColor: `var(--glass-border, var(--sf-border, var(--surface-border, ${theme.palette.divider})))`,
          // `--glass-blur` is a raw length (16px) - it backs per-component
          // opt-in glass, where it is wrapped in blur() at the point of use.
          // Reading it here handed backdrop-filter a bare length, which is not
          // a filter function, so the declaration was dropped and glass cards
          // never actually frosted anything. `--effect-backdrop` is the
          // ready-made `blur(...)` the effect layer emits for exactly this.
          backdropFilter: "var(--effect-backdrop, none)",
          ...(ownerState.variant !== "outlined" && {
            // A hairline token border on every card (not just `variant="outlined"`),
            // so a card reads as a contained surface even where its shadow is
            // faint — on the light canvas, or under a flat effect. The colour
            // still rides the effect-aware chain above (`--glass-border` wins
            // for glass, then the plain surface border).
            borderStyle: "solid",
            borderWidth: "var(--sf-border-1, var(--border-width-hairline, 1px))",
            // Ink-tinted elevation: --sf-shadow-md (the mode-tinted Serafort
            // ramp) ahead of the equally-tinted customShadows fallback, so a
            // card lifts off both the fog-white and the navy canvas.
            boxShadow: `var(--glass-shadow, var(--effect-shadow, var(--comp-card-box-shadow, var(--sf-shadow-md, ${(theme as Theme).customShadows.md}))))`,
          }),
        }),
      },
    },
    MuiCardHeader: {
      styleOverrides: {
        root: ({ theme: _theme }) => ({
          padding: "var(--comp-card-padding, var(--mui-spacing-6, 24px))",
          "& + .MuiCardContent-root, & + .MuiCardActions-root": {
            paddingBlockStart: 0,
          },
          "& + .MuiCollapse-root .MuiCardContent-root:first-of-type, & + .MuiCollapse-root .MuiCardActions-root:first-of-type":
            {
              paddingBlockStart: 0,
            },
        }),
        subheader: ({ theme }) => ({
          ...theme.typography.subtitle1,
          color: "rgb(var(--mui-palette-text-primaryChannel) / 0.55)",
        }),
        action: ({ theme }) => ({
          ...theme.typography.body1,
          color: "var(--mui-palette-text-disabled)",
          marginBlock: 0,
          marginInlineEnd: 0,
          "& .MuiIconButton-root": {
            color: "inherit",
          },
        }),
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: ({ theme: _theme }) => ({
          padding: "var(--comp-card-padding, var(--mui-spacing-6, 24px))",
          color: "var(--mui-palette-text-secondary)",
          "&:last-child": {
            paddingBlockEnd:
              "var(--comp-card-padding, var(--mui-spacing-6, 24px))",
          },
          "& + .MuiCardHeader-root, & + .MuiCardContent-root, & + .MuiCardActions-root":
            {
              paddingBlockStart: 0,
            },
          "& + .MuiCollapse-root .MuiCardHeader-root:first-of-type, & + .MuiCollapse-root .MuiCardContent-root:first-of-type, & + .MuiCollapse-root .MuiCardActions-root:first-of-type":
            {
              paddingBlockStart: 0,
            },
          "& > .MuiTabPanel-root": {
            paddingInline: 0,
            paddingBlockEnd: 0,
            "&:first-of-type": {
              paddingBlockStart: 0,
              "& ~ .MuiTabPanel-root": {
                paddingBlockStart: 0,
              },
            },
          },
        }),
      },
    },
    MuiCardActions: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: "var(--comp-card-padding, var(--mui-spacing-6, 24px))",
          "&:where(.card-actions-dense)": {
            padding:
              "var(--comp-card-padding-dense, var(--mui-spacing-3, 12px))",
            "& .MuiButton-text": {
              paddingInline: theme.spacing(3),
            },
          },
          "& + .MuiCardHeader-root, & + .MuiCardContent-root, & + .MuiCardActions-root":
            {
              paddingBlockStart: 0,
            },
          "& + .MuiCollapse-root .MuiCardHeader-root:first-of-type, & + .MuiCollapse-root .MuiCardContent-root:first-of-type, & + .MuiCollapse-root .MuiCardActions-root:first-of-type":
            {
              paddingBlockStart: 0,
            },
        }),
      },
    },
  };
};

export default card;
