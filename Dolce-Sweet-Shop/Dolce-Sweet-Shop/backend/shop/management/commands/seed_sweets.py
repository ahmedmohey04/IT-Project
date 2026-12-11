from django.core.management.base import BaseCommand

from shop.models import Sweet

U = 'https://images.unsplash.com/photo-{}?auto=format&fit=crop&w=900&q=80'

# Demo menu - the same list the frontend shows when it runs without the backend.
SAMPLES = [
    dict(slug='classic-tiramisu', name='Classic Tiramisu', category='Tiramisu', price=165, size='1 generous slice',
         tag='Best seller', flavor='Espresso & mascarpone', emoji='☕', image_url=U.format('1571877227200-a0d98ea607e9'),
         alt='A slice of tiramisu dusted with cocoa',
         description='Ladyfingers soaked in strong espresso, layered with silky mascarpone cream and finished with a thick dusting of cocoa. The Italian classic, made fresh every morning.'),
    dict(slug='lotus-tiramisu-cup', name='Lotus Tiramisu Cup', category='Tiramisu', price=120, size='1 cup (250 ml)',
         tag='New', flavor='Biscoff & cream', emoji='🥄', image_url=U.format('1586040140378-b5634cb4c8fc'),
         alt='Layered tiramisu dessert in a glass cup topped with biscuit crumbs',
         description='Our tiramisu with a twist: caramelised Lotus biscuits, coffee cream and a crunchy biscuit crumble, served in a cup you can take anywhere.'),
    dict(slug='blueberry-cheesecake', name='Blueberry Cheesecake', category='Cheesecake', price=140, size='1 slice',
         tag='Fan favourite', flavor='Vanilla & blueberry', emoji='🫐', image_url=U.format('1533134242443-d4fd215305ad'),
         alt='Slice of cheesecake with blueberry topping',
         description='Baked New York style cheesecake on a buttery biscuit base, topped with a glossy homemade blueberry compote.'),
    dict(slug='chocolate-fudge-cake', name='Chocolate Fudge Cake', category='Cakes', price=950, size='Whole cake · 10 slices',
         tag='For sharing', flavor='Dark chocolate', emoji='🎂', image_url=U.format('1578985545062-69928b1d9587'),
         alt='Chocolate cake with chocolate drip and piped frosting',
         description='Three layers of moist chocolate sponge, rich fudge frosting and a chocolate ganache drip. Perfect for birthdays and big cravings.'),
    dict(slug='black-forest-cake', name='Black Forest Cake', category='Cakes', price=850, size='Whole cake · 8 slices',
         tag='Classic', flavor='Chocolate & cherry', emoji='🍒', image_url=U.format('1606890737304-57a1ca8a5b62'),
         alt='Layered chocolate cake topped with cherries',
         description='Chocolate sponge, whipped cream and sour cherries stacked high and crowned with fresh cherries and chocolate shavings.'),
    dict(slug='raspberry-cream-cake', name='Raspberry Cream Cake', category='Cakes', price=150, size='1 slice',
         tag='Fresh fruit', flavor='Vanilla & raspberry', emoji='🍓', image_url=U.format('1565958011703-44f9829ba187'),
         alt='Slice of layered cream cake with fresh raspberries',
         description='Light vanilla sponge layered with fresh cream and juicy raspberries. Light, fruity and not too sweet.'),
    dict(slug='french-macarons', name='French Macarons', category='Pastries', price=280, size='Box of 6',
         tag='Gift idea', flavor='Mixed flavours', emoji='🌈', image_url=U.format('1569864358642-9d1684040f43'),
         alt='Colourful French macarons',
         description='Crisp-shelled, chewy almond macarons in pistachio, raspberry, salted caramel, vanilla, chocolate and lemon.'),
    dict(slug='red-velvet-cupcake', name='Red Velvet Cupcake', category='Cakes', price=85, size='1 cupcake',
         tag='Sweet treat', flavor='Cocoa & cream cheese', emoji='🧁', image_url=U.format('1614707267537-b85aaf00c4b7'),
         alt='Red velvet cupcake with cream cheese frosting',
         description='Soft red velvet sponge with a swirl of tangy cream cheese frosting and red velvet crumbs on top.'),
    dict(slug='fudge-brownies', name='Fudge Brownies', category='Chocolate', price=220, size='Box of 4',
         tag='Gooey', flavor='Belgian chocolate', emoji='🍫', image_url=U.format('1606313564200-e75d5e30476c'),
         alt='Stack of chocolate fudge brownies',
         description='Dense, fudgy brownies with a crackly top, made with Belgian dark chocolate.'),
    dict(slug='chocolate-chip-cookies', name='Chocolate Chip Cookies', category='Cookies', price=180, size='Box of 6',
         tag='Baked today', flavor='Brown butter & chocolate', emoji='🍪', image_url=U.format('1558961363-fa8fdf82db35'),
         alt='Basket of chocolate chip cookies',
         description='Crispy edges, soft and chewy middles and big pools of melted chocolate. Best enjoyed warm.'),
    dict(slug='butter-croissant', name='Butter Croissant', category='Pastries', price=65, size='1 piece',
         tag='Morning fresh', flavor='French butter', emoji='🥐', image_url=U.format('1555507036-ab1f4038808a'),
         alt='Golden butter croissants dusted with sugar',
         description='Flaky, golden and buttery, with dozens of delicate layers. Baked every morning.'),
    dict(slug='pistachio-baklava', name='Pistachio Baklava', category='Oriental', price=450, size='½ kg tray',
         tag='Oriental', flavor='Pistachio & syrup', emoji='🥮', image_url=U.format('1598110750624-207050c4f28c'),
         alt='Tray of pistachio baklava',
         description='Paper-thin filo layers, crushed pistachios and light honey syrup. A taste of the Levant.'),
    dict(slug='glazed-donuts', name='Sprinkle Donuts', category='Pastries', price=150, size='Box of 3',
         tag='Kids love it', flavor='Chocolate & sprinkles', emoji='🍩', image_url=U.format('1551024601-bec78aea704b'),
         alt='Stack of donuts with chocolate glaze and sprinkles',
         description='Fluffy yeast donuts dipped in chocolate glaze and covered with rainbow sprinkles.'),
    dict(slug='strawberry-panna-cotta', name='Strawberry Panna Cotta', category='Cheesecake', price=95, size='1 jar',
         tag='Light', flavor='Vanilla & strawberry', emoji='🍮', image_url=U.format('1488477181946-6428a0291777'),
         alt='Panna cotta jars topped with fresh strawberries',
         description='Creamy vanilla panna cotta topped with fresh strawberries, served in a little glass jar.'),
    dict(slug='chocolate-pralines', name='Chocolate Pralines', category='Chocolate', price=520, size='Box of 12',
         tag='Gift box', flavor='Assorted', emoji='🎁', image_url=U.format('1481391319762-47dff72954d9'),
         alt='Gift box of assorted chocolate pralines',
         description='Twelve hand-finished pralines: hazelnut, caramel, coffee, raspberry and more, in a gift-ready box.'),
    dict(slug='funfetti-birthday-cake', name='Funfetti Birthday Cake', category='Cakes', price=1100, size='Whole cake · 12 slices',
         tag='Party size', flavor='Vanilla & sprinkles', emoji='🎉', image_url=U.format('1464349095431-e9a21285b5f3'),
         alt='Rainbow layered birthday cake covered with sprinkles',
         description='Rainbow vanilla layers, fluffy buttercream and lots of sprinkles. Add a name on top in the order notes.'),
]


class Command(BaseCommand):
    help = 'Load the demo sweets menu (safe to re-run).'

    def handle(self, *args, **opts):
        for i, data in enumerate(SAMPLES):
            Sweet.objects.update_or_create(slug=data['slug'], defaults={**data, 'position': i})
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(SAMPLES)} sweets.'))
