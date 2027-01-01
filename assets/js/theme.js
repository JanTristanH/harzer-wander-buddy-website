jQuery(document).ready(function($){

    // Smooth on external page
    $(function() {
      setTimeout(function() {
        if (location.hash) {
          /* we need to scroll to the top of the window first, because the browser will always jump to the anchor first before JavaScript is ready, thanks Stack Overflow: http://stackoverflow.com/a/3659116 */
          window.scrollTo(0, 0);
          target = location.hash.split('#');
          smoothScrollTo($('#'+target[1]));
        }
      }, 1);

      // taken from: https://css-tricks.com/snippets/jquery/smooth-scrolling/
      $('a[href*=\\#]:not([href=\\#]):not(.skip-link)').click(function() {
        if (location.pathname.replace(/^\//,'') == this.pathname.replace(/^\//,'') && location.hostname == this.hostname) {
          smoothScrollTo($(this.hash));
          return false;
        }
      });

      function smoothScrollTo(target) {
        target = target.length ? target : $('[name=' + this.hash.slice(1) +']');

        if (target.length) {
          $('html,body').animate({
            scrollTop: target.offset().top
          }, 1000);
        }
      }
    });
	
	
	// The magnifier grows into the search field; with a term in it, it submits.
	var searchForm = document.querySelector('.bd-search');
	if (searchForm) {
		var searchToggle = searchForm.querySelector('.show-search');
		var searchInput = searchForm.querySelector('input');
		// On phones the field is always visible (see motion.css).
		var phone = window.matchMedia('(max-width: 600px)');
		var setSearch = function(open) {
			open = open || phone.matches;
			searchForm.classList.toggle('search--show', open);
			searchToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
			searchToggle.setAttribute('aria-label', open ? 'Suchen' : 'Suche öffnen');
		};
		searchToggle.addEventListener('click', function() {
			if (searchForm.classList.contains('search--show') && searchInput.value.trim()) { searchForm.requestSubmit(); return; }
			setSearch(true);
			searchInput.focus();
		});
		setSearch(false);
		phone.addEventListener('change', function() { setSearch(false); });
		searchForm.addEventListener('keydown', function(event) {
			if (event.key !== 'Escape') return;
			searchInput.value = '';
			setSearch(false);
			searchToggle.focus();
		});
		searchForm.addEventListener('focusout', function(event) {
			if (!searchForm.contains(event.relatedTarget) && !searchInput.value.trim()) setSearch(false);
		});
	}
    
    // spoilers
     $(document).on('click', '.spoiler', function() {
        $(this).removeClass('spoiler');
     });
    
 });   

// Reset animations on page: body.preload
setTimeout(function(){
	document.body.className="";
},500);

// Off-canvas navigation: keyboard operable, hidden from focus while closed
function setNavigation(open, returnFocus) {
	var toggle = document.querySelector('.nav-icon');
	var menu = document.getElementById('menu');
	if (!toggle || !menu) return;
	$(toggle).toggleClass('active', open);
	$(menu).toggleClass('active', open);
	$('#blackover-nav').toggleClass('active', open);
	$('body').toggleClass('active-side', open);
	toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
	// Blur hides the jump between the two icon shapes.
	if (toggle.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		toggle.animate([{ filter: 'blur(0)' }, { filter: 'blur(5px)', opacity: .5 }, { filter: 'blur(0)' }], { duration: 260, easing: 'ease-out' });
	}
	if (open) {
		menu.removeAttribute('inert');
		var firstLink = menu.querySelector('a');
		if (firstLink) firstLink.focus();
	} else {
		menu.setAttribute('inert', '');
		if (returnFocus) toggle.focus();
	}
}

$(document).ready(function(){
	$('.nav-icon').on('click', function(){
		setNavigation(this.getAttribute('aria-expanded') !== 'true', false);
	});
	$('#blackover-nav').on('click', function(){
		setNavigation(false, false);
	});
});

// Grid selector Inspiration
$(document).ready(function(){
	$(".grid-selector").click(function(){
		$(".grid-selector").toggleClass('active');
	});
	$(".grid-selector").click(function(){
		$(".post").toggleClass('active');
	});
});

$(document).keyup(function(e) {
	if (e.keyCode == 27 && $('#menu').hasClass('active')) {
		setNavigation(false, true);
	}
});


// remove all :hover stylesheets on mobile
function hasTouch() {
return 'ontouchstart' in document.documentElement
		|| navigator.maxTouchPoints > 0
		|| navigator.msMaxTouchPoints > 0;
}

if (hasTouch()) { 
	try {
		for (var si in document.styleSheets) {
			var styleSheet = document.styleSheets[si];
			if (!styleSheet.rules) continue;

			for (var ri = styleSheet.rules.length - 1; ri >= 0; ri--) {
				if (!styleSheet.rules[ri].selectorText) continue;

				if (styleSheet.rules[ri].selectorText.match(':hover')) {
					styleSheet.deleteRule(ri);
				}
			}
		}
	} catch (ex) {}
}


$(document).ready(function(){

    //Check to see if the window is top if not then display button
    $(window).scroll(function(){
        if ($(this).scrollTop() > 300) {
            $('.scroll-top').addClass('active');
        } else {
            $('.scroll-top').removeClass('active');
        }
    });

    //Click event to scroll to top
    $('.scroll-top').click(function(){
        $('html, body').animate({scrollTop : 0},300);
        return false;
    });

});


// DOCS

$(document).ready(function(){
    

     //Check to see if the back-menu is in the div
    $(window).scroll(function(){
        if ($(this).scrollTop() > 130) {
            $('.back-page-button-dark').removeClass('back-page-button-w');
        } else {
            $('.back-page-button-dark').addClass('back-page-button-w');
        }
    });


});
