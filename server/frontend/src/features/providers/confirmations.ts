import type { ConfirmOptions } from "@stefgo/react-ui-components";
import { CONFIG_AREA_LABELS, describeHold, type ClusterHold, type Provider } from "@dpm/shared";

/** Deleting a provider takes it out of its sites and forgets its credentials. */
export function describeDeleteProvider(provider: Pick<Provider, "name" | "siteIds">): ConfirmOptions {
    const sites = provider.siteIds.length;
    return {
        title: `Delete the provider "${provider.name}"?`,
        description: `${sites > 0 ? `It leaves ${sites === 1 ? "the site" : `the ${sites} sites`} it belongs to, and its` : "Its"} stored credentials are deleted. Records at the DNS server itself stay as they are.`,
        confirmLabel: "Delete provider",
        variant: "danger",
    };
}

/** Writing an area that is held back: what is gone at the primary goes at every other node too. */
export function describeApplyHeld(hold: ClusterHold, primaryName: string): ConfirmOptions {
    return {
        title: `Write ${CONFIG_AREA_LABELS[hold.area]} to the other nodes?`,
        description: `${describeHold(hold, primaryName)}. They are removed from every other node as well, and DPM keeps no copy of them.`,
        confirmLabel: "Apply anyway",
        variant: "danger",
    };
}
