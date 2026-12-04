TETRAHEDRAL LED BALANCER - R1 PACKAGING STUDY

NOT FOR FABRICATION. No generated imagery.

Open tetrahedron.scad in OpenSCAD. Set show_covers, show_sweeps, show_electronics and cutaway as needed. Model uses mm. Grey board blocks are bounding envelopes, not detailed PCBs. Cyan boxes combine holder and loaded cell. Amber motor envelope follows maxon EC32 flat reference; motor is not selected.

To rebuild: node build.mjs; node report.mjs. Open report.html or print it to landscape A4 PDF with background graphics.

Mass: 918.1 g estimated; 81.9 g remaining to 1kg. No dynamic feasibility or rotor-containment validation claimed.

Geometric validation: 259 separating-axis tests pass for modeled envelopes and bridge/spacer obstacles. Minimum reported separation 2.57 mm. Connections and additional hardware excluded. Source PCB outline60x48; loaded height14 is assumed. Full clearance list and transforms in layout-data.json.

Sources:
S1
BeagleConnect QuadESC source PCB
https://github.com/embedconsult/quadesc/blob/45bd6176d90fb5e856fa9ffb09c58c3a1d5182f3/mainboard/mainboard.kicad_pcb
Edge.Cuts bounds x70..130 / y76..124 mm; board thickness 1.62 mm. Component heights are not established by this extraction.

S2
Keystone 18350 holders, catalog page 28
https://www.keyelco.com/userAssets/file/K75p28.pdf
1095 through-hole holder: 44.39 x 20.7 mm; body height reference 18 mm. Model allows 22 mm loaded height. Pin-level footprint must be taken from approved drawing.

S3
Keeppower P18350R manufacturer page
https://www.keeppower.com/product/max-10a-discharge-keeppower-18350-1200mah-protected-li-ion-rechargeable-battery-p18350r/
Candidate: 18.7 x 39.5 mm (+/-0.2), 24 g, 1200 mAh. Physical spring travel and pack current remain to be verified.

S4
maxon EC32 flat 15 W, catalog drawing
https://www.maxongroup.com/medias/sys_master/root/8882562662430/EN-21-292.pdf
Reference only: 57 g; body diameter32, flange envelope34, axial body15.9, shaft diameter4. Not a procurement recommendation or a validated actuator selection.

S5
TI BQ25798 charger
https://www.ti.com/product/BQ25798
Example 1-4S buck-boost charging architecture; final circuit not selected.

S6
TI BQ76922 monitor/protector
https://www.ti.com/product/BQ76922
Example 3-5S cell monitoring/protection with balancing; final circuit not selected.

PDF rebuild (Node.js and pdf-lib required; npm install pdf-lib):
  node build.mjs
  node report.mjs
  inkscape assembly.svg --export-filename=assembly.png --export-width=1400
  inkscape face-plan.svg --export-filename=face-plan.png --export-width=1400
  inkscape face-section.svg --export-filename=face-section.png --export-width=1400
  node pdf.mjs
The PDF is written one directory above this folder. Source snapshot pins the KiCad revision used for dimensions. Changing geometry requires regenerating PNGs before rebuilding PDF.
