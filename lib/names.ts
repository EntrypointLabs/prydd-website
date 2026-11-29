import "server-only"
import { Connection } from "@solana/web3.js"
import {
  NameRegistryState,
  devnet,
  getDomainKeySync,
} from "@bonfida/spl-name-service"

/**
 * Prydd Names: `tolu.prydd.co` is the web card for `tolu.prydd.sol`.
 *
 * The card reads the name straight from Solana, the same record any wallet
 * resolves, so the address it shows is exactly where a Send to
 * `tolu.prydd.sol` lands. Nothing here asks the Prydd backend.
 */

const CLUSTER = process.env.PRYDD_NAMES_CLUSTER === "mainnet" ? "mainnet" : "devnet"
const PARENT = process.env.PRYDD_NAMES_PARENT ?? "prydd"
const RPC_URL =
  process.env.PRYDD_NAMES_RPC_URL ??
  (CLUSTER === "mainnet"
    ? "https://api.mainnet-beta.solana.com"
    : "https://api.devnet.solana.com")

/** The host names live under: `<name>.prydd.co`. */
export const NAMES_HOST = process.env.PRYDD_NAMES_WEB_HOST ?? "prydd.co"

/** How long a resolved card is reused before Solana is asked again. */
export const NAME_REVALIDATE_SECONDS = 60

/** A DNS label and an SNS label at once. */
const LABEL = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export interface PryddName {
  name: string
  solName: string
  url: string
  address: string
  cluster: "devnet" | "mainnet"
}

export function isNameLabel(value: string): boolean {
  return value.length >= 1 && value.length <= 63 && LABEL.test(value)
}

/**
 * Null when the name does not exist, is not a valid label, or the chain
 * cannot be read. The page treats all three the same: there is no card.
 */
export async function resolvePryddName(input: string): Promise<PryddName | null> {
  const name = input.toLowerCase()
  if (!isNameLabel(name)) return null
  const domain = `${name}.${PARENT}`
  const { pubkey } =
    CLUSTER === "devnet"
      ? devnet.utils.getDomainKeySync(domain)
      : getDomainKeySync(domain)
  try {
    const connection = new Connection(RPC_URL, "confirmed")
    const { registry, nftOwner } = await NameRegistryState.retrieve(connection, pubkey)
    return {
      name,
      solName: `${domain}.sol`,
      url: `https://${name}.${NAMES_HOST}`,
      address: (nftOwner ?? registry.owner).toBase58(),
      cluster: CLUSTER,
    }
  } catch {
    // Most often the account does not exist; a failed RPC reads the same.
    return null
  }
}
