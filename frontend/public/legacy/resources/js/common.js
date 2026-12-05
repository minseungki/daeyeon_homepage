//HTML5 태그 block 선언
document.createElement('header');
document.createElement('footer');
document.createElement('section');
document.createElement('aside');
document.createElement('nav');
document.createElement('article');

var $ClickEvent = false;

$(function(){
	// device width check
	$(window).resize(function(){
		var width = parseInt($(this).width());
		if(width>=780) { //web
			$('#wrap').removeClass('device_mb');
			$('#wrap').addClass('device_web');
			$('#header_wb').css('display', 'block');
			$('#header_mb').css('display', 'none');
			$('#header_mb .btn_nav').click();
			$ClickEvent = true;
		}else if (width<780) { //mb
			$('#wrap').removeClass('device_web');
			$('#wrap').addClass('device_mb');
			$('#header_mb').css('display', 'block');
			$('#header_wb').css('display', 'none');
			$ClickEvent = false;
		}
	}).resize();
});

$(document).ready(function(){
	// url control
		var thisPath = $(location).attr('pathname');
		var urlArr = thisPath.split("/");

		Directory = urlArr[1];
		switch(Directory){
			case 'about' :
				var visual_Class = 'visual_about';
				var title_Text = 'ABOUT DAEYOUN';
				break;
			case 'products' :
				var visual_Class = 'visual_products';
				var title_Text = 'PRODUCTS';
				break;
			case 'technology' :
				var visual_Class = 'visual_technology';
				var title_Text = 'TECHNOLOGY';
				break;
			case 'contact' :
				var visual_Class = 'visual_contact';
				var title_Text = 'CONTACT DAEYOUN';
				break;
		};
		$('#visual').addClass(visual_Class);
		$('#visual').find('.visual_title').text(title_Text);

	// a link
		$("a").each(function(){
			if( $(this).attr("href") == "#" || $(this).attr("href") == "#none" || $(this).attr("href") == ""){
				$(this).attr("href", "javascript:void(0)");
			}
		});

	// dim tag
		if($('.dim').length == 0){
			$('body').append('<div class="dim"></div>');
		};

	// nav wb
		Header_Wb('#header_wb');
		function Header_Wb(){
			var $this = $('#header_wb');
			$this.find('nav, .nav_2dep_bg').mouseover(function(){
				$this.find('.nav_2dep').stop().animate({height:'239px'}, 300, 'linear');
				$this.find('.nav_2dep_bg').stop().animate({height:'239px'}, 200, 'linear');
			})
			$this.find('nav, .nav_2dep_bg').mouseout(function(){
				$this.find('.nav_2dep').stop().animate({height:'0px'}, 200, 'linear');
				$this.find('.nav_2dep_bg').stop().animate({height:'0px'}, 300, 'linear');
			});

			$this.find('nav li').mouseover(function(){
				$(this).children('p').addClass('active');
			});
			$this.find('nav li').mouseout(function(){
				$(this).children('p').removeClass('active');
			});
		};

	// nav mb
		Header_Mb('#header_mb');
		function Header_Mb(){
			var $this = $('#header_mb');
			$this.find('.btn_nav').click(function(){
				if(!$ClickEvent){
					$(this).addClass('active');
					$('.dim').fadeIn().css('background','#fff');
					$this.find('nav').fadeIn();
					$('html').css('overflow', 'hidden');
					$ClickEvent = true;
				}else{
					$(this).removeClass('active');
					$('.dim').fadeOut();
					$this.find('nav').fadeOut();
					$('html').css('overflow', 'inherit');
					$ClickEvent = false;
				};
			});
			$this.find('nav ul li p').each(function(){
				$(this).find('a').bind('click', function(){
					if(!$(this).parent().hasClass('active')){
						$this.find('nav ul li p').removeClass('active');
						$(this).parent().addClass('active');
						$this.find('.nav_2dep').stop().slideUp();
						$this.find('.active').next('.nav_2dep').stop().slideDown();
					};
				});
			});
		};

	// quick
		var main_check = $('#wrap').hasClass('main');
		$(window).scroll(function(){
			var Position = $(this).scrollTop();
			if(!main_check && Position >= 482){
				$('#quick').css({position:'fixed', top:'0'});
			}else if(!main_check && Position < 482){
				$('#quick').css({position:'absolute', top:'482px'});
			}else if(main_check && Position >= 835){
				$('#quick').css({position:'fixed', top:'0'});
			}else if(main_check && Position < 835){
				$('#quick').css({position:'absolute', top:'835px'});
			}
		});

	// select ui
		(function($){
			$.fn.extend({
				customStyle : function(options) {
					if(!$.browser.msie || ($.browser.msie&&$.browser.version>6)){
						return this.each(function() {
							var currentSelected = $(this).find(':selected');
								$(this).after('<span class="customStyleSelectBox"><span class="customStyleSelectBoxInner">'+currentSelected.text()+'</span>&nbsp;</span>').css({position:'absolute', opacity:0,fontSize:$(this).next().css('font-size')});
							var selectBoxSpan = $(this).next();
							var selectBoxWidth = parseInt($(this).width()) - parseInt(selectBoxSpan.css('padding-left')) -parseInt(selectBoxSpan.css('padding-right'));
							var selectBoxSpanInner = selectBoxSpan.find(':first-child');
								selectBoxSpan.css({display:'inline-block'});
								selectBoxSpanInner.css({width:selectBoxWidth, display:'inline-block'});
							var selectBoxHeight = parseInt(selectBoxSpan.height()) + parseInt(selectBoxSpan.css('padding-top')) + parseInt(selectBoxSpan.css('padding-bottom'));
								$(this).height(selectBoxHeight).change(function(){
								selectBoxSpanInner.text($(this).find(':selected').text()).parent().addClass('changed');
							});
						});
					}
				}
			});
		})(jQuery);

		$(function(){
			$('.select_ui').customStyle();
		});

	// select_type_ul
		$('.select_type_ul').each(function(){
			var $this = $(this);
			var $Select = $this.children('ul');
			var SelectSelected =$this.find('.selected').text();
			var $SelectOpen = false;
			$this.find('.selected_text').text(SelectSelected);
			$this.bind('click', function(){
				if(!$SelectOpen){
					$this.find('.selected_text').addClass('active');
					$this.find('ul').addClass('active');
					$Select.slideDown();
					$SelectOpen = true;
				}else{
					$this.find('.selected_text').removeClass('active');
					$this.find('ul').removeClass('active');
					$Select.slideUp();
					$SelectOpen = false;
				};
			});
			$Select.find('li').click(function(){
				var SelectChange = $(this).text();
				$this.find('li').removeClass('selected');
				$this.find('.selected_text').text(SelectChange).removeClass('active');
				$(this).addClass('selected');
				$Select.slideUp();
			});
		});

	// Accordion_Top
		$('.Accordion_Top').each(function(){
			var $ListLi = $(this).find('ul > li');

			$ListLi.click(function(){
				var $this = $(this);
				$ListLi.removeClass('active');
				$ListLi.not($this).find('.view_box').slideUp();
				$this.addClass('active');
				$this.find('.view_box').slideDown();
			});
		});

	// main #visual swiper
		var swiper = new Swiper('.main #visual .swiper-container',{
			effect : 'fade',
			speed: 1000,
			autoplay:{
				delay:5000,
				disableOnInteraction:false
			},
			pagination: {
				el: '.swiper-pagination',
				clickable: true,
			},
			navigation:{
				nextEl:'.swiper-button-next',
				prevEl:'.swiper-button-prev'
			}
		});
});//(document).ready END