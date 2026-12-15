{
  description = "printscript-ui: entorno de desarrollo";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs =
    { nixpkgs, flake-utils, ... }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = nixpkgs.legacyPackages.${system};

        # Build y tests (npm viene con nodejs)
        packages = with pkgs; [ nodejs_22 ];
      in
      {
        devShells.default = pkgs.mkShell {
          inherit packages;
          # npm ci no baja el binario de Cypress: el que baja no corre en NixOS (ver el shell e2e)
          CYPRESS_INSTALL_BINARY = "0";
        };

        # Tests de Cypress (nix develop .#e2e): el binario de nixpkgs, de la misma versión que el
        # paquete cypress de package.json
        devShells.e2e = pkgs.mkShell {
          inherit packages;
          CYPRESS_INSTALL_BINARY = "0";
          CYPRESS_RUN_BINARY = "${pkgs.cypress}/bin/Cypress";
        };
      }
    );
}
