function ConvertTo-DshDesktopLaunchUrl([string]$Text, [ValidateRange(1, 65535)][int]$Port) {
    # Accept only the root launch URL for this desktop's local DSH server.
    # Use one canonical loopback origin so the redirected page reuses its cookie.
    if ($Text.Trim() -cmatch '\A(?i:http://(?:127\.0\.0\.1|localhost)):(?<port>[1-9][0-9]{0,4})/\?token=(?<token>[A-Za-z0-9_-]{1,256})\z' -and
        [int]$Matches.port -eq $Port) {
        return "http://127.0.0.1:$Port/?token=$($Matches.token)"
    }
}

function Test-DshDesktopHttp($Basic) {
    # A protected root can accept navigation even when the anonymous probe gets 401.
    return ($Basic.State -eq 'matched' -and $Basic.HttpStatus -in @(200, 401))
}
