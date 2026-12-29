import { NextRequest } from "next/server"
import { addAccountRoute } from "@/lib/add-account-route"

export const runtime = "nodejs"

export function POST(request: NextRequest) {
  return addAccountRoute(request, "printer")
}
