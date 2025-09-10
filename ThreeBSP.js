var ThreeBSP = (function() {
	'use strict';

	var //

	THREE = window.THREE,

	ThreeBSP = function( geometry ) {
		// Convert THREE.Geometry to ThreeBSP
		var i, _i, face, vertex, faceVertexUvs, uvs,
			polygon,
			polygons = [],
			tree;

		if ( geometry instanceof THREE.Geometry ) {
			this.matrix = new THREE.Matrix4;
		} else if ( geometry instanceof THREE.Mesh ) {
			// #todo: add support for multiple materials
			geometry.updateMatrix();
			this.matrix = geometry.matrix.clone();
			geometry = geometry.geometry;
		} else if ( geometry instanceof BSP.Node ) {
			this.tree = geometry;
			this.matrix = new THREE.Matrix4;
			return this;
		} else {
			throw 'ThreeBSP: Given geometry is not supported';
		}

		for ( i = 0, _i = geometry.faces.length; i < _i; i++ ) {
			face = geometry.faces[i];
			faceVertexUvs = geometry.faceVertexUvs[0][i];
			polygon = new BSP.Polygon;

			if ( face instanceof THREE.Face3 ) {
				vertex = geometry.vertices[ face.a ];
				uvs = faceVertexUvs ? new THREE.Vector2( faceVertexUvs[0].x, faceVertexUvs[0].y ) : null;
				vertex = new BSP.Vertex( vertex.x, vertex.y, vertex.z, face.vertexNormals[0], uvs );
				vertex.applyMatrix4( this.matrix );
				polygon.vertices.push( vertex );

				vertex = geometry.vertices[ face.b ];
				uvs = faceVertexUvs ? new THREE.Vector2( faceVertexUvs[1].x, faceVertexUvs[1].y ) : null;
				vertex = new BSP.Vertex( vertex.x, vertex.y, vertex.z, face.vertexNormals[1], uvs );
				vertex.applyMatrix4( this.matrix );
				polygon.vertices.push( vertex );

				vertex = geometry.vertices[ face.c ];
				uvs = faceVertexUvs ? new THREE.Vector2( faceVertexUvs[2].x, faceVertexUvs[2].y ) : null;
				vertex = new BSP.Vertex( vertex.x, vertex.y, vertex.z, face.vertexNormals[2], uvs );
				vertex.applyMatrix4( this.matrix );
				polygon.vertices.push( vertex );
			} else if ( typeof THREE.Face4 ) {
				vertex = geometry.vertices[ face.a ];
				uvs = faceVertexUvs ? new THREE.Vector2( faceVertexUvs[0].x, faceVertexUvs[0].y ) : null;
				vertex = new BSP.Vertex( vertex.x, vertex.y, vertex.z, face.vertexNormals[0], uvs );
				vertex.applyMatrix4( this.matrix );
				polygon.vertices.push( vertex );

				vertex = geometry.vertices[ face.b ];
				uvs = faceVertexUvs ? new THREE.Vector2( faceVertexUvs[1].x, faceVertexUvs[1].y ) : null;
				vertex = new BSP.Vertex( vertex.x, vertex.y, vertex.z, face.vertexNormals[1], uvs );
				vertex.applyMatrix4( this.matrix );
				polygon.vertices.push( vertex );

				vertex = geometry.vertices[ face.c ];
				uvs = faceVertexUvs ? new THREE.Vector2( faceVertexUvs[2].x, faceVertexUvs[2].y ) : null;
				vertex = new BSP.Vertex( vertex.x, vertex.y, vertex.z, face.vertexNormals[2], uvs );
				vertex.applyMatrix4( this.matrix );
				polygon.vertices.push( vertex );

				vertex = geometry.vertices[ face.d ];
				uvs = faceVertexUvs ? new THREE.Vector2( faceVertexUvs[3].x, faceVertexUvs[3].y ) : null;
				vertex = new BSP.Vertex( vertex.x, vertex.y, vertex.z, face.vertexNormals[3], uvs );
				vertex.applyMatrix4( this.matrix );
				polygon.vertices.push( vertex );
			} else {
				throw 'ThreeBSP: Triangle face expected';
			}

			polygon.calculateProperties();
			polygons.push( polygon );
		}

		this.tree = new BSP.Node( polygons );
	};

	ThreeBSP.prototype.subtract = function( other_tree ) {
		var a = this.tree.clone(),
			b = other_tree.tree.clone();

		a.invert();
		a.clipTo( b );
		b.clipTo( a );
		b.invert();
		b.clipTo( a );
		b.invert();
		a.build( b.allPolygons() );
		a.invert();
		return new ThreeBSP( a );
	};

	ThreeBSP.prototype.union = function( other_tree ) {
		var a = this.tree.clone(),
			b = other_tree.tree.clone();

		a.clipTo( b );
		b.clipTo( a );
		b.invert();
		b.clipTo( a );
		b.invert();
		a.build( b.allPolygons() );
		return new ThreeBSP( a );
	};

	ThreeBSP.prototype.intersect = function( other_tree ) {
		var a = this.tree.clone(),
			b = other_tree.tree.clone();

		a.invert();
		b.clipTo( a );
		b.invert();
		a.clipTo( b );
		b.clipTo( a );
		a.build( b.allPolygons() );
		a.invert();
		return new ThreeBSP( a );
	};

	ThreeBSP.prototype.toGeometry = function() {
		var i, j,
			matrix = new THREE.Matrix4().getInverse( this.matrix ),
			geometry = new THREE.Geometry(),
			polygons = this.tree.allPolygons(),
			polygon_count = polygons.length,
			polygon, polygon_vertice_count,
			vertice_dict = {},
			vertex, face,
			verticeUvs;

		for ( i = 0; i < polygon_count; i++ ) {
			polygon = polygons[i];
			polygon_vertice_count = polygon.vertices.length;

			for ( j = 2; j < polygon_vertice_count; j++ ) {
				verticeUvs = [];

				vertex = polygon.vertices[0];
				verticeUvs.push( new THREE.Vector2( vertex.uv.x, vertex.uv.y ) );
				vertex = new THREE.Vector3( vertex.x, vertex.y, vertex.z );
				vertex.applyMatrix4( matrix );
				if ( typeof vertice_dict[ vertex.x + ',' + vertex.y + ',' + vertex.z ] === 'undefined' ) {
					geometry.vertices.push( vertex );
					vertice_dict[ vertex.x + ',' + vertex.y + ',' + vertex.z ] = geometry.vertices.length - 1;
				}

				vertex = polygon.vertices[j-1];
				verticeUvs.push( new THREE.Vector2( vertex.uv.x, vertex.uv.y ) );
				vertex = new THREE.Vector3( vertex.x, vertex.y, vertex.z );
				vertex.applyMatrix4( matrix );
				if ( typeof vertice_dict[ vertex.x + ',' + vertex.y + ',' + vertex.z ] === 'undefined' ) {
					geometry.vertices.push( vertex );
					vertice_dict[ vertex.x + ',' + vertex.y + ',' + vertex.z ] = geometry.vertices.length - 1;
				}

				vertex = polygon.vertices[j];
				verticeUvs.push( new THREE.Vector2( vertex.uv.x, vertex.uv.y ) );
				vertex = new THREE.Vector3( vertex.x, vertex.y, vertex.z );
				vertex.applyMatrix4( matrix );
				if ( typeof vertice_dict[ vertex.x + ',' + vertex.y + ',' + vertex.z ] === 'undefined' ) {
					geometry.vertices.push( vertex );
					vertice_dict[ vertex.x + ',' + vertex.y + ',' + vertex.z ] = geometry.vertices.length - 1;
				}

				face = new THREE.Face3(
					vertice_dict[ polygon.vertices[0].x + ',' + polygon.vertices[0].y + ',' + polygon.vertices[0].z ],
					vertice_dict[ polygon.vertices[j-1].x + ',' + polygon.vertices[j-1].y + ',' + polygon.vertices[j-1].z ],
					vertice_dict[ polygon.vertices[j].x + ',' + polygon.vertices[j].y + ',' + polygon.vertices[j].z ],
					new THREE.Vector3( polygon.normal.x, polygon.normal.y, polygon.normal.z )
				);

				geometry.faces.push( face );
				geometry.faceVertexUvs[0].push( verticeUvs );
			}

		}
		return geometry;
	};

	ThreeBSP.prototype.toMesh = function( material ) {
		var geometry = this.toGeometry(),
			mesh = new THREE.Mesh( geometry, material );

		mesh.position.setFromMatrixPosition( this.matrix );
		mesh.rotation.setFromRotationMatrix( this.matrix );

		return mesh;
	};


	var BSP = {
		Tree: null,
		Vertex: null,
		Polygon: null,
		Node: null
	};


	BSP.Vertex = function( x, y, z, normal, uv ) {
		this.x = x;
		this.y = y;
		this.z = z;
		this.normal = normal || new THREE.Vector3;
		this.uv = uv || new THREE.Vector2;
	};

	BSP.Vertex.prototype.clone = function() {
		return new BSP.Vertex( this.x, this.y, this.z, this.normal.clone(), this.uv.clone() );
	};

	BSP.Vertex.prototype.applyMatrix4 = function ( m ) {
		// input: THREE.Matrix4 affine matrix
		var x = this.x, y = this.y, z = this.z;
		var e = m.elements;

		this.x = e[0] * x + e[4] * y + e[8]  * z + e[12];
		this.y = e[1] * x + e[5] * y + e[9]  * z + e[13];
		this.z = e[2] * x + e[6] * y + e[10] * z + e[14];

		return this;
	};

	BSP.Vertex.prototype.interpolate = function( other, t ) {
		return new BSP.Vertex(
			this.x + ( other.x - this.x ) * t,
			this.y + ( other.y - this.y ) * t,
			this.z + ( other.z - this.z ) * t,
			this.normal.clone().lerp( other.normal, t ),
			this.uv.clone().lerp( other.uv, t )
		);
	};


	BSP.Polygon = function( vertices, normal, w ) {
		this.vertices = vertices || [];
		this.normal = normal;
		this.w = w;

		if ( this.vertices.length ) this.calculateProperties();
	};

// THIS IS THE NEW, CORRECTED VERSION
BSP.Polygon.prototype.calculateProperties = function() {
    var a = this.vertices[0],
        b = this.vertices[1],
        c = this.vertices[2];

    // Convert BSP Vertices to THREE.Vector3 for math operations
    var vecA = new THREE.Vector3(a.x, a.y, a.z);
    var vecB = new THREE.Vector3(b.x, b.y, b.z);
    var vecC = new THREE.Vector3(c.x, c.y, c.z);

    this.normal = vecB.clone().sub(vecA).cross(
        vecC.clone().sub(vecA)
    ).normalize();

    this.w = this.normal.clone().dot(vecA);

    return this;
};
	BSP.Polygon.prototype.clone = function() {
		var i, vertice_count,
			polygon = new BSP.Polygon;

		for ( i = 0, vertice_count = this.vertices.length; i < vertice_count; i++ ) {
			polygon.vertices.push( this.vertices[i].clone() );
		};
		polygon.calculateProperties();

		return polygon;
	};

	BSP.Polygon.prototype.flip = function() {
		var i, vertices = [];

		this.normal.multiplyScalar( -1 );
		this.w *= -1;

		for ( i = this.vertices.length - 1; i >= 0; i-- ) {
			vertices.push( this.vertices[i] );
		};
		this.vertices = vertices;

		return this;
	};

	BSP.Polygon.prototype.classifyVertex = function( vertex ) {
		var side_value = this.normal.dot( vertex ) - this.w;

		if ( side_value < -BSP.EPSILON ) {
			return BSP.BACK;
		} else if ( side_value > BSP.EPSILON ) {
			return BSP.FRONT;
		} else {
			return BSP.COPLANAR;
		}
	};

	BSP.Polygon.prototype.classifySide = function( polygon ) {
		var i, vertex, classification,
			num_positive = 0,
			num_negative = 0,
			vertice_count = polygon.vertices.length;

		for ( i = 0; i < vertice_count; i++ ) {
			vertex = polygon.vertices[i];
			classification = this.classifyVertex( vertex );
			if ( classification === BSP.FRONT ) {
				num_positive++;
			} else if ( classification === BSP.BACK ) {
				num_negative++;
			}
		}

		if ( num_positive > 0 && num_negative === 0 ) {
			return BSP.FRONT;
		} else if ( num_positive === 0 && num_negative > 0 ) {
			return BSP.BACK;
		} else if ( num_positive === 0 && num_negative === 0 ) {
			return BSP.COPLANAR;
		} else {
			return BSP.SPANNING;
		}
	};

// THIS IS THE NEW, CORRECTED VERSION FOR splitPolygon
BSP.Polygon.prototype.splitPolygon = function( polygon, coplanar_front, coplanar_back, front, back ) {
    var classification = this.classifySide( polygon );

    if ( classification === BSP.COPLANAR ) {
        ( this.normal.dot( polygon.normal ) > 0 ? coplanar_front : coplanar_back ).push( polygon );
    } else if ( classification === BSP.FRONT ) {
        front.push( polygon );
    } else if ( classification === BSP.BACK ) {
        back.push( polygon );
    } else {
        var vertice_count = polygon.vertices.length,
            i, j, ti, tj, vi, vj,
            t, v,
            f = [],
            b = [];

        for ( i = 0; i < vertice_count; i++ ) {
            j = (i + 1) % vertice_count;
            vi = polygon.vertices[i];
            vj = polygon.vertices[j];
            ti = this.classifyVertex( vi );
            tj = this.classifyVertex( vj );

            if ( ti != BSP.BACK ) f.push( vi );
            if ( ti != BSP.FRONT ) b.push( vi );
            if ( (ti | tj) === BSP.SPANNING ) {
                
                // ----- START OF THE FIX -----
                // Convert the simple vertex objects to full THREE.Vector3 objects to do math
                var vec_vi = new THREE.Vector3( vi.x, vi.y, vi.z );
                var vec_vj = new THREE.Vector3( vj.x, vj.y, vj.z );

                // Now perform the math on the proper Vector3 objects
                t = ( this.w - this.normal.dot( vec_vi ) ) / this.normal.dot( vec_vj.clone().sub( vec_vi ) );
                // ----- END OF THE FIX -----

                v = vi.interpolate( vj, t );
                f.push( v );
                b.push( v );
            }
        }

        if ( f.length >= 3 ) front.push( new BSP.Polygon( f ).calculateProperties() );
        if ( b.length >= 3 ) back.push( new BSP.Polygon( b ).calculateProperties() );
    }
};
	BSP.Node = function( polygons ) {
		this.polygons = [];
		this.front = this.back = undefined;

		if ( !(polygons instanceof Array) || polygons.length === 0 ) return;

		this.divider = polygons[0].clone();

		var polygon,
			front = [],
			back = [];

		for ( var i = 0, _i = polygons.length; i < _i; i++ ) {
			polygon = polygons[i];
			this.divider.splitPolygon( polygon, this.polygons, this.polygons, front, back );
		}

		if ( front.length ) {
			this.front = new BSP.Node( front );
		}

		if ( back.length ) {
			this.back = new BSP.Node( back );
		}
	};

	BSP.Node.prototype.isConvex = function( polygons ) {
		var i, j;
		for ( i = 0; i < polygons.length; i++ ) {
			for ( j = 0; j < polygons.length; j++ ) {
				if ( i !== j && polygons[i].classifySide( polygons[j] ) !== BSP.BACK ) {
					return false;
				}
			}
		}
		return true;
	};

	BSP.Node.prototype.build = function( polygons ) {
		var polygon_count = polygons.length,
			front = [],
			back = [];

		if ( this.divider === undefined ) {
			this.divider = polygons[0].clone();
		}

		for ( var i = 0; i < polygon_count; i++ ) {
			this.divider.splitPolygon( polygons[i], this.polygons, this.polygons, front, back );
		}

		if ( front.length ) {
			if ( this.front === undefined ) this.front = new BSP.Node();
			this.front.build( front );
		}

		if ( back.length ) {
			if ( this.back === undefined ) this.back = new BSP.Node();
			this.back.build( back );
		}
	};

	BSP.Node.prototype.allPolygons = function() {
		var polygons = this.polygons.slice();
		if ( this.front ) polygons = polygons.concat( this.front.allPolygons() );
		if ( this.back ) polygons = polygons.concat( this.back.allPolygons() );
		return polygons;
	};

	BSP.Node.prototype.clone = function() {
		var node = new BSP.Node();
		node.divider = this.divider && this.divider.clone();
		node.polygons = this.polygons.map( function( polygon ) { return polygon.clone(); } );
		node.front = this.front && this.front.clone();
		node.back = this.back && this.back.clone();
		return node;
	};

	BSP.Node.prototype.invert = function() {
		var i, polygon_count, temp;

		for ( i = 0, polygon_count = this.polygons.length; i < polygon_count; i++ ) {
			this.polygons[i].flip();
		}

		this.divider.flip();
		if ( this.front ) this.front.invert();
		if ( this.back ) this.back.invert();

		temp = this.front;
		this.front = this.back;
		this.back = temp;

		return this;
	};

	BSP.Node.prototype.clipPolygons = function( polygons ) {
		if ( !this.divider ) return polygons.slice();

		var polygon_count,
			front = [],
			back = [];

		for ( var i = 0, polygon_count = polygons.length; i < polygon_count; i++ ) {
			this.divider.splitPolygon( polygons[i], front, back, front, back );
		}

		if ( this.front ) front = this.front.clipPolygons( front );
		if ( this.back ) back = this.back.clipPolygons( back );
		else back = [];

		return front.concat( back );
	};

	BSP.Node.prototype.clipTo = function( node ) {
		this.polygons = node.clipPolygons( this.polygons );
		if ( this.front ) this.front.clipTo( node );
		if ( this.back ) this.back.clipTo( node );
	};


	BSP.EPSILON = 1e-5;
	BSP.COPLANAR = 0;
	BSP.FRONT = 1;
	BSP.BACK = 2;
	BSP.SPANNING = 3;

	return ThreeBSP;
})();