// Gaps measured on this model with the parts closed. [name, inches, note, engine]
export const FIT=[
 ['Front lid gap, all round',.19,'Evened out. On the scan it was about 0.27 in on the driver side and 0.14 in on the other'],
 ['Engine to rear clam',2.6,'Tightest point is the top of the intake','coyote'],['Engine to rear clam',3.4,'Tightest point is the rear throttle adapter','viper'],
 ['Crank pulley to recess box',3.5,'Your donor’s pulley may stick out further','viper'],
 ['Lowest engine part to belly',.9,'The pan sits above the floor of the tub','coyote'],['Lowest engine part to belly',1,'Only with a pan this shallow: measure yours','viper'],
 ['Front caliper to wheel',.46,'Ask Superlite to confirm it for this wheel'],['Rear caliper to wheel',1.4,''],
 ['Front tire to fender, straight',.6,'After trimming the fender’s inner lip in the model. The scan as it came touched the tire, so ask Superlite about clearance with this wheel'],
 ['Front tire to liner, straight',1.5,'The tire meets the liner at about 17.5° of steering, and that is where the wheel stops here'],
 ['Rear tire to liner',1.3,'Leaves room for about 1 in of bump'],
 ['Door glass inside the door',.39,'New curved glass, all the way down'],
 ['Steering wheel to seat cushion',9,'Room for your legs to slide under'],
 ['Garage: height, doors up',74.1,'Measured from the ground'],['Garage: width, both doors up',96.4,'The doors slide out about 6 in each side before they lift'],['Garage: height, rear clam up',75.3,''],['Garage: space ahead, front clam open',4.3,'How far the clam moves past the nose']];

FIT.splice(FIT.findIndex(f=>f[0]=='Front tire to liner, straight'),1,['Front tire to liner, straight',1.5,'The tire meets the liner at about 21° of steering, and that is where the wheel stops here'],['Front bump before the tire meets the fender',.3,'Too little to drive on. A 275/30R19 on the same wheel gives about 1.2 in. A wheel tucked in 0.6 in as well, about −10 mm offset, gives about 1.9. Measure this on the real car before you order wheels']);
FIT.push(['Seat to roof frame, over the driver',35,'Allows about 1 in of seat pad. Leaned back, a person of about 5 ft 10 in just fits without a helmet, so sit in one before you commit']);
